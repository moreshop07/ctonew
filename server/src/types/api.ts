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