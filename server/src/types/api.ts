export interface HeadwearOption {
  id: string
  labelEn: string
  labelZh: string
  visualCue?: string | null
  paletteHint?: string | null
}

export interface ProfessionOption {
  id: string
  labelEn: string
  labelZh: string
  visualCue?: string | null
  paletteHint?: string | null
}

export interface ActionSceneOption {
  id: string
  labelEn: string
  labelZh: string
  visualCue?: string | null
  paletteHint?: string | null
  promptFragment?: string | null
  setting?: string | null
  props?: string | null
  mood?: string | null
  motion?: string | null
}

export interface SceneComboResponse {
  id: string
  titleEn: string
  titleZh: string
  miniStoryEn?: string | null
  miniStoryZh?: string | null
  promptEn?: string | null
  promptZh?: string | null
  visualCue?: string | null
  paletteHint?: string | null
  headwear: HeadwearOption
  profession: ProfessionOption
  actionScene: ActionSceneOption
}

export interface OptionsResponse {
  headwear: HeadwearOption[]
  profession: ProfessionOption[]
  actionScene: ActionSceneOption[]
}

export interface SceneCombosQuery {
  profession?: string
  headwear?: string
  actionScene?: string
  limit?: number
  offset?: number
}

export interface CreateGenerationRequest {
  sceneComboId: string
  yueyueReferenceUrl?: string
}

export interface GenerationJobResponse {
  id: string
  sceneComboId: string
  status: 'queued' | 'processing' | 'completed' | 'failed'
  errorMessage?: string | null
  totalPrompts: number
  completedCount: number
  createdAt: string
  updatedAt: string
}

export interface GeneratedImageResponse {
  beatNumber: number
  imageUrl: string
  promptUsed?: string | null
}

export interface GenerationJobDetailsResponse extends GenerationJobResponse {
  images: GeneratedImageResponse[]
  sceneCombo?: {
    titleEn: string
    titleZh: string
    headwear: string
    profession: string
    action: string
  }
}