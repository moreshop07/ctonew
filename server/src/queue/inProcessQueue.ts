import { EventEmitter } from 'events'
import type { GenerationQueueJob, QueueHandler } from './types.js'
import { prisma } from '../services/prisma.js'
import { soraClient } from '../sora/client.js'
import { localStorageHelper } from '../storage/localFs.js'
import type { GenerationPayload } from '../sora/types.js'

export class InProcessQueue extends EventEmitter implements QueueHandler {
  private queue: GenerationQueueJob[] = []
  private processing: boolean = false
  private workerCount: number = 2

  constructor(workerCount: number = 2) {
    super()
    this.workerCount = workerCount
    this.startWorkers()
  }

  async enqueue(job: GenerationQueueJob): Promise<void> {
    this.queue.push(job)
    this.emit('job-enqueued', job)
  }

  private startWorkers(): void {
    for (let i = 0; i < this.workerCount; i++) {
      this.processQueue()
    }
  }

  private async processQueue(): Promise<void> {
    while (true) {
      if (this.queue.length === 0) {
        await new Promise(resolve => setTimeout(resolve, 1000))
        continue
      }

      const job = this.queue.shift()
      if (!job) continue

      try {
        await this.processJob(job)
      } catch (error) {
        console.error(`Error processing job ${job.jobId}:`, error)
      }
    }
  }

  private async processJob(queueJob: GenerationQueueJob): Promise<void> {
    const { jobId, sceneComboId, yueyueReferenceUrl } = queueJob

    try {
      // Update status to processing
      await prisma.generationJob.update({
        where: { id: jobId },
        data: { status: 'processing', updatedAt: new Date() }
      })

      // Fetch scene combo with all related data
      const sceneCombo = await prisma.sceneCombo.findUnique({
        where: { id: sceneComboId },
        include: {
          headwear: true,
          profession: true,
          actionScene: true,
          storyBeats: {
            orderBy: { beatNumber: 'asc' }
          }
        }
      })

      if (!sceneCombo) {
        throw new Error(`SceneCombo not found: ${sceneComboId}`)
      }

      // Ensure job directory exists
      await localStorageHelper.ensureJobDirectory(jobId)

      // Generate images for each story beat
      const generatedImages: Array<{ beatNumber: number; imageUrl: string; imagePath: string; promptUsed: string }> = []

      for (const storyBeat of sceneCombo.storyBeats) {
        const payload: GenerationPayload = {
          sceneComboId,
          beatNumber: storyBeat.beatNumber,
          prompt: storyBeat.contentEn, // Use English content as base
          headwearLabel: sceneCombo.headwear.labelEn,
          professionLabel: sceneCombo.profession.labelEn,
          actionLabel: sceneCombo.actionScene.labelEn
        }

        try {
          // Submit job to SORA
          const soraJob = await soraClient.submitJob(payload, yueyueReferenceUrl)
          
          // Poll until completion
          const status = await soraClient.pollUntilCompletion(soraJob.id)

          if (status.status === 'completed' && status.video_url) {
            // Save image reference (in production, download the actual file)
            const imagePath = await localStorageHelper.saveImageFromUrl(jobId, storyBeat.beatNumber, status.video_url)

            const promptUsed = soraClient.constructPrompt(payload, yueyueReferenceUrl)

            generatedImages.push({
              beatNumber: storyBeat.beatNumber,
              imageUrl: status.video_url,
              imagePath,
              promptUsed
            })

            // Update job progress
            await prisma.generationJob.update({
              where: { id: jobId },
              data: {
                completedCount: generatedImages.length,
                updatedAt: new Date()
              }
            })
          } else {
            throw new Error(`SORA job failed for beat ${storyBeat.beatNumber}: ${status.error_message}`)
          }
        } catch (error) {
          console.error(`Error generating image for beat ${storyBeat.beatNumber}:`, error)
          throw error
        }
      }

      // Save all generated images to database
      for (const image of generatedImages) {
        await prisma.generatedImage.create({
          data: {
            jobId,
            beatNumber: image.beatNumber,
            imageUrl: image.imageUrl,
            imagePath: image.imagePath,
            promptUsed: image.promptUsed
          }
        })
      }

      // Create manifest
      const manifest = {
        jobId,
        sceneComboId,
        status: 'completed',
        sceneCombo: {
          titleEn: sceneCombo.titleEn,
          titleZh: sceneCombo.titleZh,
          headwear: sceneCombo.headwear.labelEn,
          profession: sceneCombo.profession.labelEn,
          action: sceneCombo.actionScene.labelEn
        },
        images: generatedImages.map(img => ({
          beatNumber: img.beatNumber,
          url: img.imageUrl
        })),
        createdAt: new Date().toISOString()
      }

      await localStorageHelper.saveManifest(jobId, manifest)

      // Mark job as completed
      await prisma.generationJob.update({
        where: { id: jobId },
        data: {
          status: 'completed',
          completedCount: generatedImages.length,
          metadata: JSON.stringify(manifest),
          updatedAt: new Date()
        }
      })

      this.emit('job-completed', { jobId, imageCount: generatedImages.length })
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'

      await prisma.generationJob.update({
        where: { id: jobId },
        data: {
          status: 'failed',
          errorMessage,
          updatedAt: new Date()
        }
      })

      this.emit('job-failed', { jobId, error: errorMessage })
    }
  }

  async close(): Promise<void> {
    // Wait for queue to empty
    while (this.queue.length > 0) {
      await new Promise(resolve => setTimeout(resolve, 1000))
    }
  }
}

// Global queue instance
let globalQueue: InProcessQueue | null = null

export function getQueue(): InProcessQueue {
  if (!globalQueue) {
    globalQueue = new InProcessQueue(parseInt(process.env.QUEUE_WORKERS || '2'))
  }
  return globalQueue
}
