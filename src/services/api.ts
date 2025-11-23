import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor for logging
apiClient.interceptors.request.use(
  (config) => {
    console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`)
    return config
  },
  (error) => {
    console.error('❌ API Request Error:', error)
    return Promise.reject(error)
  }
)

// Response interceptor for logging and error handling
apiClient.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.status} ${response.config.url}`)
    return response
  },
  (error) => {
    console.error('❌ API Response Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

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

export interface OptionsResponse {
  headwear: HeadwearOption[]
  profession: ProfessionOption[]
  actionScene: ActionSceneOption[]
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

export interface SceneCombosResponse {
  data: SceneComboResponse[]
  pagination: {
    total: number
    limit: number
    offset: number
    hasMore: boolean
  }
}

export interface SceneCombosQuery {
  profession?: string
  headwear?: string
  actionScene?: string
  limit?: number
  offset?: number
}

// API Functions
export const api = {
  // Get all options (headwear, profession, actionScene)
  getOptions: async (): Promise<OptionsResponse> => {
    const response = await apiClient.get('/api/options')
    return response.data
  },

  // Get scene combos with optional filtering
  getSceneCombos: async (query: SceneCombosQuery = {}): Promise<SceneCombosResponse> => {
    const response = await apiClient.get('/api/scene-combos', { params: query })
    return response.data
  },

  // Health check
  healthCheck: async (): Promise<{ status: string; timestamp: string }> => {
    const response = await apiClient.get('/health')
    return response.data
  },
}

export default api