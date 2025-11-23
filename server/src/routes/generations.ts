import { Router, Request, Response } from 'express'
import { prisma } from '../services/prisma.js'
import { getQueue } from '../queue/inProcessQueue.js'
import { localStorageHelper } from '../storage/localFs.js'
import type { CreateGenerationRequest, GenerationJobResponse, GenerationJobDetailsResponse } from '../types/api.js'
import * as fs from 'fs/promises'
import { join } from 'path'
import JSZip from 'jszip'

const router = Router()

/**
 * POST /api/generations
 * Create a new generation job
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const { sceneComboId, yueyueReferenceUrl } = req.body as CreateGenerationRequest

    // Validate sceneComboId
    if (!sceneComboId) {
      return res.status(400).json({ error: 'sceneComboId is required' })
    }

    // Verify scene combo exists
    const sceneCombo = await prisma.sceneCombo.findUnique({
      where: { id: sceneComboId }
    })

    if (!sceneCombo) {
      return res.status(404).json({ error: 'SceneCombo not found' })
    }

    // Create generation job
    const job = await prisma.generationJob.create({
      data: {
        sceneComboId,
        status: 'queued',
        totalPrompts: 8,
        metadata: JSON.stringify({
          yueyueReferenceUrl
        })
      }
    })

    // Enqueue background work
    const queue = getQueue()
    await queue.enqueue({
      jobId: job.id,
      sceneComboId,
      yueyueReferenceUrl
    })

    const response: GenerationJobResponse = {
      id: job.id,
      sceneComboId: job.sceneComboId,
      status: job.status as any,
      errorMessage: job.errorMessage,
      totalPrompts: job.totalPrompts,
      completedCount: job.completedCount,
      createdAt: job.createdAt.toISOString(),
      updatedAt: job.updatedAt.toISOString()
    }

    res.status(201).json(response)
  } catch (error) {
    console.error('Error creating generation job:', error)
    res.status(500).json({ error: 'Failed to create generation job' })
  }
})

/**
 * GET /api/generations/:id
 * Get generation job status and images
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params

    const job = await prisma.generationJob.findUnique({
      where: { id },
      include: {
        generatedImages: {
          orderBy: { beatNumber: 'asc' }
        },
        sceneCombo: {
          include: {
            headwear: true,
            profession: true,
            actionScene: true
          }
        }
      }
    })

    if (!job) {
      return res.status(404).json({ error: 'Generation job not found' })
    }

    const response: GenerationJobDetailsResponse = {
      id: job.id,
      sceneComboId: job.sceneComboId,
      status: job.status as any,
      errorMessage: job.errorMessage,
      totalPrompts: job.totalPrompts,
      completedCount: job.completedCount,
      createdAt: job.createdAt.toISOString(),
      updatedAt: job.updatedAt.toISOString(),
      images: job.generatedImages.map(img => ({
        beatNumber: img.beatNumber,
        imageUrl: img.imageUrl,
        promptUsed: img.promptUsed
      })),
      sceneCombo: job.sceneCombo ? {
        titleEn: job.sceneCombo.titleEn,
        titleZh: job.sceneCombo.titleZh,
        headwear: job.sceneCombo.headwear.labelEn,
        profession: job.sceneCombo.profession.labelEn,
        action: job.sceneCombo.actionScene.labelEn
      } : undefined
    }

    res.json(response)
  } catch (error) {
    console.error('Error fetching generation job:', error)
    res.status(500).json({ error: 'Failed to fetch generation job' })
  }
})

/**
 * GET /api/generations/:id/archive
 * Download generation job results as a zip file
 */
router.get('/:id/archive', async (req: Request, res: Response) => {
  try {
    const { id } = req.params

    const job = await prisma.generationJob.findUnique({
      where: { id },
      include: {
        generatedImages: {
          orderBy: { beatNumber: 'asc' }
        }
      }
    })

    if (!job) {
      return res.status(404).json({ error: 'Generation job not found' })
    }

    if (job.status !== 'completed') {
      return res.status(400).json({ error: 'Generation job is not completed' })
    }

    // Create zip file
    const zip = new JSZip()

    // Add images
    const jobPath = await localStorageHelper.getJobDirectory(id)
    for (const image of job.generatedImages) {
      const imagePath = join(jobPath, `image-${image.beatNumber}.png`)

      try {
        const imageBuffer = await fs.readFile(imagePath)
        zip.file(`image-${image.beatNumber}.png`, imageBuffer)
      } catch (error) {
        console.warn(`Could not read image file: ${imagePath}`, error)
        // Continue with other images
      }
    }

    // Add manifest
    try {
      const manifest = await localStorageHelper.readManifest(id)
      zip.file('manifest.json', JSON.stringify(manifest, null, 2))
    } catch (error) {
      console.warn('Could not read manifest file', error)
      // Add basic manifest if file doesn't exist
      const basicManifest = {
        jobId: id,
        status: job.status,
        images: job.generatedImages.map(img => ({
          beatNumber: img.beatNumber,
          url: img.imageUrl
        }))
      }
      zip.file('manifest.json', JSON.stringify(basicManifest, null, 2))
    }

    // Generate zip and send
    const buffer = await zip.generateAsync({ type: 'nodebuffer' })

    res.setHeader('Content-Type', 'application/zip')
    res.setHeader('Content-Disposition', `attachment; filename="generation-${id}.zip"`)
    res.send(buffer)
  } catch (error) {
    console.error('Error creating archive:', error)
    res.status(500).json({ error: 'Failed to create archive' })
  }
})

/**
 * GET /api/generations
 * List generation jobs with pagination
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const { limit = 50, offset = 0, status } = req.query

    const where: any = {}
    if (status) {
      where.status = status
    }

    const [jobs, total] = await Promise.all([
      prisma.generationJob.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: Number(limit),
        skip: Number(offset),
        include: {
          generatedImages: {
            select: {
              beatNumber: true
            }
          }
        }
      }),
      prisma.generationJob.count({ where })
    ])

    const response = {
      data: jobs.map(job => ({
        id: job.id,
        sceneComboId: job.sceneComboId,
        status: job.status,
        errorMessage: job.errorMessage,
        totalPrompts: job.totalPrompts,
        completedCount: job.completedCount,
        imageCount: job.generatedImages.length,
        createdAt: job.createdAt.toISOString(),
        updatedAt: job.updatedAt.toISOString()
      })),
      pagination: {
        total,
        limit: Number(limit),
        offset: Number(offset),
        hasMore: Number(offset) + Number(limit) < total
      }
    }

    res.json(response)
  } catch (error) {
    console.error('Error fetching generation jobs:', error)
    res.status(500).json({ error: 'Failed to fetch generation jobs' })
  }
})

export { router as generationsRouter }
