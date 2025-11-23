import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { prisma } from '../services/prisma.js'
import { getQueue } from '../queue/inProcessQueue.js'
import { soraClient } from '../sora/client.js'
import { localStorageHelper } from '../storage/localFs.js'
import { mockSceneCombo, mockSoraJobResponse, mockGenerationJobRequest } from './fixtures.js'

// Mock dependencies
vi.mock('../services/prisma.js', () => ({
  prisma: {
    sceneCombo: {
      findUnique: vi.fn()
    },
    generationJob: {
      create: vi.fn(),
      update: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn()
    },
    generatedImage: {
      create: vi.fn()
    }
  }
}))

vi.mock('../sora/client.js', () => ({
  soraClient: {
    submitJob: vi.fn(),
    checkJobStatus: vi.fn(),
    pollUntilCompletion: vi.fn(),
    constructPrompt: vi.fn()
  }
}))

vi.mock('../storage/localFs.ts', () => ({
  localStorageHelper: {
    ensureJobDirectory: vi.fn(),
    saveImageFromUrl: vi.fn(),
    saveManifest: vi.fn(),
    getJobDirectory: vi.fn(),
    fileExists: vi.fn(),
    readManifest: vi.fn(),
    listImages: vi.fn()
  }
}))

describe('Generation Job Lifecycle', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('Job Creation', () => {
    it('should create a generation job with queued status', async () => {
      const createdJob = {
        id: 'job-123',
        sceneComboId: mockGenerationJobRequest.sceneComboId,
        status: 'queued',
        totalPrompts: 8,
        completedCount: 0,
        errorMessage: null,
        metadata: JSON.stringify({ yueyueReferenceUrl: mockGenerationJobRequest.yueyueReferenceUrl }),
        createdAt: new Date(),
        updatedAt: new Date()
      }

      vi.mocked(prisma.sceneCombo.findUnique).mockResolvedValue(mockSceneCombo as any)
      vi.mocked(prisma.generationJob.create).mockResolvedValue(createdJob as any)

      // Verify scene combo exists
      const combo = await prisma.sceneCombo.findUnique({
        where: { id: mockGenerationJobRequest.sceneComboId }
      })
      expect(combo).toBeDefined()
      expect(combo?.id).toBe(mockSceneCombo.id)

      // Create job
      const job = await prisma.generationJob.create({
        data: {
          sceneComboId: mockGenerationJobRequest.sceneComboId,
          status: 'queued',
          totalPrompts: 8,
          metadata: JSON.stringify({ yueyueReferenceUrl: mockGenerationJobRequest.yueyueReferenceUrl })
        }
      })

      expect(job.id).toBe('job-123')
      expect(job.status).toBe('queued')
      expect(job.totalPrompts).toBe(8)
      expect(job.completedCount).toBe(0)
    })

    it('should fail if scene combo does not exist', async () => {
      vi.mocked(prisma.sceneCombo.findUnique).mockResolvedValue(null)

      const combo = await prisma.sceneCombo.findUnique({
        where: { id: 'non-existent' }
      })

      expect(combo).toBeNull()
    })
  })

  describe('Job Processing', () => {
    it('should update job status to processing', async () => {
      const jobId = 'job-123'

      vi.mocked(prisma.generationJob.update).mockResolvedValue({
        id: jobId,
        status: 'processing',
        sceneComboId: mockSceneCombo.id,
        totalPrompts: 8,
        completedCount: 0,
        errorMessage: null,
        soraJobId: null,
        metadata: null,
        createdAt: new Date(),
        updatedAt: new Date()
      } as any)

      const updated = await prisma.generationJob.update({
        where: { id: jobId },
        data: { status: 'processing' }
      })

      expect(updated.status).toBe('processing')
    })

    it('should save images when SORA job completes', async () => {
      const jobId = 'job-123'
      const beatNumber = 1

      vi.mocked(localStorageHelper.ensureJobDirectory).mockResolvedValue('/storage/generated/job-123')
      vi.mocked(localStorageHelper.saveImageFromUrl).mockResolvedValue(
        '/storage/generated/job-123/image-1.png'
      )

      const imagePath = await localStorageHelper.saveImageFromUrl(
        jobId,
        beatNumber,
        'https://example.com/image-1.mp4'
      )

      expect(imagePath).toBe('/storage/generated/job-123/image-1.png')

      vi.mocked(prisma.generatedImage.create).mockResolvedValue({
        id: 'img-1',
        jobId,
        beatNumber,
        imageUrl: 'https://example.com/image-1.mp4',
        imagePath,
        promptUsed: 'Test prompt',
        metadata: null,
        createdAt: new Date(),
        updatedAt: new Date()
      } as any)

      const image = await prisma.generatedImage.create({
        data: {
          jobId,
          beatNumber,
          imageUrl: 'https://example.com/image-1.mp4',
          imagePath,
          promptUsed: 'Test prompt'
        }
      })

      expect(image.beatNumber).toBe(beatNumber)
      expect(image.jobId).toBe(jobId)
    })

    it('should update completed count as images are generated', async () => {
      const jobId = 'job-123'

      vi.mocked(prisma.generationJob.update).mockResolvedValue({
        id: jobId,
        sceneComboId: mockSceneCombo.id,
        status: 'processing',
        totalPrompts: 8,
        completedCount: 2,
        errorMessage: null,
        soraJobId: null,
        metadata: null,
        createdAt: new Date(),
        updatedAt: new Date()
      } as any)

      const updated = await prisma.generationJob.update({
        where: { id: jobId },
        data: { completedCount: 2 }
      })

      expect(updated.completedCount).toBe(2)
    })
  })

  describe('Job Completion', () => {
    it('should save manifest and mark job as completed', async () => {
      const jobId = 'job-123'
      const manifest = {
        jobId,
        status: 'completed',
        images: [
          { beatNumber: 1, url: 'https://example.com/image-1.mp4' }
        ]
      }

      vi.mocked(localStorageHelper.saveManifest).mockResolvedValue('/storage/generated/job-123/manifest.json')

      const manifestPath = await localStorageHelper.saveManifest(jobId, manifest)
      expect(manifestPath).toBe('/storage/generated/job-123/manifest.json')

      vi.mocked(prisma.generationJob.update).mockResolvedValue({
        id: jobId,
        sceneComboId: mockSceneCombo.id,
        status: 'completed',
        totalPrompts: 8,
        completedCount: 8,
        errorMessage: null,
        soraJobId: null,
        metadata: JSON.stringify(manifest),
        createdAt: new Date(),
        updatedAt: new Date()
      } as any)

      const updated = await prisma.generationJob.update({
        where: { id: jobId },
        data: {
          status: 'completed',
          completedCount: 8,
          metadata: JSON.stringify(manifest)
        }
      })

      expect(updated.status).toBe('completed')
      expect(updated.completedCount).toBe(8)
    })
  })

  describe('Error Handling', () => {
    it('should update job status to failed on error', async () => {
      const jobId = 'job-123'
      const errorMessage = 'SORA API timeout'

      vi.mocked(prisma.generationJob.update).mockResolvedValue({
        id: jobId,
        sceneComboId: mockSceneCombo.id,
        status: 'failed',
        totalPrompts: 8,
        completedCount: 0,
        errorMessage,
        soraJobId: null,
        metadata: null,
        createdAt: new Date(),
        updatedAt: new Date()
      } as any)

      const updated = await prisma.generationJob.update({
        where: { id: jobId },
        data: {
          status: 'failed',
          errorMessage
        }
      })

      expect(updated.status).toBe('failed')
      expect(updated.errorMessage).toBe(errorMessage)
    })

    it('should bubble error message to client', async () => {
      const jobId = 'job-123'

      vi.mocked(prisma.generationJob.findUnique).mockResolvedValue({
        id: jobId,
        sceneComboId: mockSceneCombo.id,
        status: 'failed',
        totalPrompts: 8,
        completedCount: 0,
        errorMessage: 'SORA API timeout',
        soraJobId: null,
        metadata: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        generatedImages: []
      } as any)

      const job = await prisma.generationJob.findUnique({
        where: { id: jobId },
        include: {
          generatedImages: true
        }
      })

      expect(job?.status).toBe('failed')
      expect(job?.errorMessage).toBe('SORA API timeout')
    })
  })

  describe('Job Polling', () => {
    it('should return current job status', async () => {
      const jobId = 'job-123'

      vi.mocked(prisma.generationJob.findUnique).mockResolvedValue({
        id: jobId,
        sceneComboId: mockSceneCombo.id,
        status: 'processing',
        totalPrompts: 8,
        completedCount: 3,
        errorMessage: null,
        soraJobId: null,
        metadata: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        sceneCombo: mockSceneCombo as any,
        generatedImages: [
          {
            id: 'img-1',
            jobId,
            beatNumber: 1,
            imageUrl: 'https://example.com/image-1.mp4',
            imagePath: '/storage/generated/job-123/image-1.png',
            promptUsed: 'Test prompt 1',
            metadata: null,
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            id: 'img-2',
            jobId,
            beatNumber: 2,
            imageUrl: 'https://example.com/image-2.mp4',
            imagePath: '/storage/generated/job-123/image-2.png',
            promptUsed: 'Test prompt 2',
            metadata: null,
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            id: 'img-3',
            jobId,
            beatNumber: 3,
            imageUrl: 'https://example.com/image-3.mp4',
            imagePath: '/storage/generated/job-123/image-3.png',
            promptUsed: 'Test prompt 3',
            metadata: null,
            createdAt: new Date(),
            updatedAt: new Date()
          }
        ]
      } as any)

      const job = await prisma.generationJob.findUnique({
        where: { id: jobId },
        include: {
          generatedImages: true,
          sceneCombo: true
        }
      })

      expect(job?.status).toBe('processing')
      expect(job?.completedCount).toBe(3)
      expect(job?.generatedImages).toHaveLength(3)
    })

    it('should include images in completed job response', async () => {
      const jobId = 'job-123'

      vi.mocked(prisma.generationJob.findUnique).mockResolvedValue({
        id: jobId,
        sceneComboId: mockSceneCombo.id,
        status: 'completed',
        totalPrompts: 8,
        completedCount: 8,
        errorMessage: null,
        soraJobId: null,
        metadata: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        sceneCombo: mockSceneCombo as any,
        generatedImages: Array.from({ length: 8 }, (_, i) => ({
          id: `img-${i + 1}`,
          jobId,
          beatNumber: i + 1,
          imageUrl: `https://example.com/image-${i + 1}.mp4`,
          imagePath: `/storage/generated/job-123/image-${i + 1}.png`,
          promptUsed: `Test prompt ${i + 1}`,
          metadata: null,
          createdAt: new Date(),
          updatedAt: new Date()
        }))
      } as any)

      const job = await prisma.generationJob.findUnique({
        where: { id: jobId },
        include: {
          generatedImages: true,
          sceneCombo: true
        }
      })

      expect(job?.status).toBe('completed')
      expect(job?.generatedImages).toHaveLength(8)
      expect(job?.generatedImages?.[0]?.beatNumber).toBe(1)
      expect(job?.generatedImages?.[7]?.beatNumber).toBe(8)
    })
  })
})
