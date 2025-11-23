export interface SoraPayload {
  model: string
  prompt: string
  duration?: number
  quality?: 'hd' | 'standard'
  aspect_ratio?: '1:1' | '16:9' | '9:16'
  reference_images?: string[]
  metadata?: Record<string, any>
}

export interface SoraJobResponse {
  id: string
  status: 'queued' | 'processing' | 'completed' | 'failed'
  prompt: string
  video_url?: string
  error_message?: string
  created_at: string
  updated_at: string
}

export interface SoraJobStatus {
  id: string
  status: 'queued' | 'processing' | 'completed' | 'failed'
  progress?: number
  video_url?: string
  error_message?: string
}

export interface GenerationPayload {
  sceneComboId: string
  beatNumber: number
  prompt: string
  headwearLabel: string
  professionLabel: string
  actionLabel: string
  yueyueReferenceUrl?: string
}
