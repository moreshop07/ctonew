import axios, { AxiosInstance } from 'axios'
import type { SoraPayload, SoraJobResponse, SoraJobStatus, GenerationPayload } from './types.js'

const SORA_API_KEY = process.env.SORA_API_KEY || ''
const SORA_API_BASE_URL = process.env.SORA_API_BASE_URL || 'https://api.soraai.com'
const SORA_CALLBACK_URL = process.env.SORA_CALLBACK_URL || 'http://localhost:3001/api/generations/webhook'

export class SoraClient {
  private client: AxiosInstance
  private pollingInterval: number = 5000 // 5 seconds
  private maxPollingAttempts: number = 120 // 10 minutes max

  constructor() {
    this.client = axios.create({
      baseURL: SORA_API_BASE_URL,
      headers: {
        'Authorization': `Bearer ${SORA_API_KEY}`,
        'Content-Type': 'application/json'
      }
    })
  }

  /**
   * Construct a SORA prompt with Yueyue reference traits and scene context
   */
  public constructPrompt(payload: GenerationPayload, yueyueReferenceUrl?: string): string {
    const yueyueContext = yueyueReferenceUrl 
      ? `Reference Yueyue character with these traits: ${payload.headwearLabel} ${payload.professionLabel}.`
      : ''

    const sceneContext = `Scene: ${payload.actionLabel}. ${payload.prompt}`

    const fullPrompt = [
      yueyueContext,
      sceneContext,
      'Pixar/Q-style animation, vibrant colors, whimsical mood.'
    ].filter(Boolean).join(' ')

    return fullPrompt
  }

  /**
   * Submit a generation job to SORA
   */
  async submitJob(payload: GenerationPayload, yueyueReferenceUrl?: string): Promise<SoraJobResponse> {
    const prompt = this.constructPrompt(payload, yueyueReferenceUrl)

    const soraPayload: SoraPayload = {
      model: 'sora-1.0',
      prompt,
      duration: 5,
      quality: 'hd',
      aspect_ratio: '16:9',
      reference_images: yueyueReferenceUrl ? [yueyueReferenceUrl] : [],
      metadata: {
        sceneComboId: payload.sceneComboId,
        beatNumber: payload.beatNumber,
        headwear: payload.headwearLabel,
        profession: payload.professionLabel,
        action: payload.actionLabel,
        callbackUrl: SORA_CALLBACK_URL
      }
    }

    try {
      const response = await this.client.post<SoraJobResponse>('/v1/video/generations', soraPayload)
      return response.data
    } catch (error) {
      throw new Error(`Failed to submit SORA job: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Check the status of a generation job
   */
  async checkJobStatus(jobId: string): Promise<SoraJobStatus> {
    try {
      const response = await this.client.get<SoraJobResponse>(`/v1/video/generations/${jobId}`)
      const data = response.data

      return {
        id: data.id,
        status: data.status,
        video_url: data.video_url,
        error_message: data.error_message
      }
    } catch (error) {
      throw new Error(`Failed to check SORA job status: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Poll a job until completion or timeout
   */
  async pollUntilCompletion(jobId: string): Promise<SoraJobStatus> {
    let attempts = 0

    while (attempts < this.maxPollingAttempts) {
      const status = await this.checkJobStatus(jobId)

      if (status.status === 'completed' || status.status === 'failed') {
        return status
      }

      attempts++
      await new Promise(resolve => setTimeout(resolve, this.pollingInterval))
    }

    throw new Error(`SORA job ${jobId} polling timeout after ${this.maxPollingAttempts} attempts`)
  }

  /**
   * Generate multiple images for story beats
   */
  async generateStoryBeats(
    payload: GenerationPayload,
    yueyueReferenceUrl?: string,
    beatNumbers: number[] = [1, 2, 3, 4, 5, 6, 7, 8]
  ): Promise<Map<number, SoraJobStatus>> {
    const jobIds = new Map<number, string>()

    // Submit all jobs
    for (const beatNumber of beatNumbers) {
      try {
        const beatPayload: GenerationPayload = {
          ...payload,
          beatNumber
        }

        const jobResponse = await this.submitJob(beatPayload, yueyueReferenceUrl)
        jobIds.set(beatNumber, jobResponse.id)
      } catch (error) {
        console.error(`Failed to submit SORA job for beat ${beatNumber}:`, error)
      }
    }

    // Poll all jobs
    const results = new Map<number, SoraJobStatus>()

    for (const [beatNumber, jobId] of jobIds) {
      try {
        const status = await this.pollUntilCompletion(jobId)
        results.set(beatNumber, status)
      } catch (error) {
        console.error(`Failed to complete SORA job for beat ${beatNumber}:`, error)
        results.set(beatNumber, {
          id: jobId,
          status: 'failed',
          error_message: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    return results
  }
}

export const soraClient = new SoraClient()
