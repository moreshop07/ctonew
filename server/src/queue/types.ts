export interface GenerationQueueJob {
  jobId: string
  sceneComboId: string
  yueyueReferenceUrl?: string
}

export interface QueueProcessor {
  process(job: GenerationQueueJob): Promise<void>
}

export interface QueueHandler {
  enqueue(job: GenerationQueueJob): Promise<void>
  close(): Promise<void>
}
