import { prisma } from '../services/prisma.js'
import { seedBaseOptions } from './seedBaseOptions.js'

// Templates for generating varied scene combos
const settingTemplates = [
  'modern office', 'cozy library', 'bustling hospital', 'high-tech laboratory', 
  'elegant courtroom', 'outdoor garden', 'rooftop terrace', 'coffee shop', 
  'university campus', 'community center', 'art gallery', 'park bench',
  'city street', 'quiet study room', 'conference hall', 'medical clinic'
]

const propVariations = [
  'digital tablet', 'stack of books', 'medical charts', 'blueprints', 
  'laptop computer', 'whiteboard', 'research papers', 'coffee mug',
  'stethoscope', 'legal documents', 'engineering tools', 'prescription pad',
  'presentation remote', 'tablet device', 'notebook and pen', 'diagnostic equipment'
]

const moodVariations = [
  'focused and determined', 'calm and professional', 'enthusiastic and passionate',
  'thoughtful and deliberate', 'confident and assured', 'caring and compassionate',
  'analytical and precise', 'creative and innovative', 'methodical and thorough',
  'inspired and motivated', 'serene and composed', 'energetic and dynamic'
]

const motionVariations = [
  'subtle nodding', 'purposeful walking', 'graceful gesturing', 'focused writing',
  'steady typing', 'measured pacing', 'expressive hand movements', 'attentive listening',
  'confident presenting', 'careful examining', 'skillful demonstrating', 'patient explaining'
]

const miniStoryTemplates = {
  en: [
    'In the {setting}, {profession} {action} with {props}, feeling {mood}.',
    'The {profession} {action} in the {setting}, surrounded by {props}.',
    'With {props} in hand, the {profession} {action} in the {setting}, {motion}.',
    'A {profession} {action} in the {setting}, showing {mood} dedication.',
    'In the {setting}, {action} becomes an art form for this {profession}.'
  ],
  zh: [
    '在{setting}，{profession}{action}，使用{props}，表情{mood}。',
    '{profession}在{setting}{action}，周围摆放着{props}。',
    '手持{props}，{profession}在{setting}{action}，{motion}。',
    '一位{profession}在{setting}{action}，展现出{mood}的专业精神。',
    '在{setting}，{action}成为这位{profession}的艺术形式。'
  ]
}

const professionLabels = {
  pharmacist: { en: 'pharmacist', zh: '药剂师' },
  nurse: { en: 'nurse', zh: '护士' },
  doctor: { en: 'doctor', zh: '医生' },
  lawyer: { en: 'lawyer', zh: '律师' },
  engineer: { en: 'engineer', zh: '工程师' }
}

const actionLabels = {
  thinking: { en: 'thinking deeply', zh: '深入思考' },
  presenting: { en: 'presenting confidently', zh: '自信演讲' },
  working: { en: 'working diligently', zh: '勤奋工作' },
  celebrating: { en: 'celebrating success', zh: '庆祝成功' },
  learning: { en: 'learning eagerly', zh: '努力学习' },
  helping: { en: 'helping compassionately', zh: '热心帮助' }
}

// Deterministic hash function for consistent randomization
function deterministicHash(input: string): number {
  let hash = 0
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32bit integer
  }
  return Math.abs(hash)
}

// Seeded random number generator
function seededRandom(seed: number): () => number {
  let current = seed
  return () => {
    current = (current * 9301 + 49297) % 233280
    return current / 233280
  }
}

function generateMiniStory(
  professionId: string,
  actionId: string,
  comboIndex: number,
  language: 'en' | 'zh'
): string {
  const seed = deterministicHash(`${professionId}-${actionId}-${comboIndex}`)
  const random = seededRandom(seed)
  
  const templates = miniStoryTemplates[language]
  const template = templates[Math.floor(random() * templates.length)]
  
  const settingIndex = Math.floor(random() * settingTemplates.length * 1000) % settingTemplates.length
  const propIndex = Math.floor(random() * propVariations.length * 1000) % propVariations.length
  const moodIndex = Math.floor(random() * moodVariations.length * 1000) % moodVariations.length
  const motionIndex = Math.floor(random() * motionVariations.length * 1000) % motionVariations.length
  
  const profession = professionLabels[professionId as keyof typeof professionLabels]?.[language] || professionId
  const action = actionLabels[actionId as keyof typeof actionLabels]?.[language] || actionId
  
  return template
    .replace('{setting}', settingTemplates[settingIndex])
    .replace('{profession}', profession)
    .replace('{action}', action)
    .replace('{props}', propVariations[propIndex])
    .replace('{mood}', moodVariations[moodIndex])
    .replace('{motion}', motionVariations[motionIndex])
}

function generateSceneComboTitle(
  professionId: string,
  actionId: string,
  headwearId: string,
  comboIndex: number,
  language: 'en' | 'zh'
): string {
  const seed = deterministicHash(`${professionId}-${actionId}-${headwearId}-${comboIndex}-title`)
  const random = seededRandom(seed)
  
  const profession = professionLabels[professionId as keyof typeof professionLabels]?.[language] || professionId
  const action = actionLabels[actionId as keyof typeof actionLabels]?.[language] || actionId
  
  const titleTemplates = language === 'en' ? [
    `${profession}'s ${action}`,
    `The ${profession} ${action}`,
    `${action} ${profession}`,
    `${profession} at Work: ${action}`,
    `Professional ${action}: ${profession}`
  ] : [
    `${profession}${action}`,
    `${profession}的${action}`,
    `${action}中的${profession}`,
    `工作中的${profession}：${action}`,
    `专业${action}：${profession}`
  ]
  
  return titleTemplates[Math.floor(random() * titleTemplates.length)]
}

async function seedSceneCombos() {
  try {
    console.log('🌱 Seeding scene combos...')
    
    // Ensure base options exist
    await seedBaseOptions()
    
    const [headwear, professions, actions] = await Promise.all([
      prisma.headwear.findMany(),
      prisma.profession.findMany(),
      prisma.actionScene.findMany()
    ])
    
    if (headwear.length === 0 || professions.length === 0 || actions.length === 0) {
      throw new Error('Base options not found. Please run seed:base first.')
    }
    
    const sceneCombos = []
    let comboIndex = 0
    
    // Generate combinations - aim for 50-100 unique combos
    for (const profession of professions) {
      for (const action of actions) {
        // Create 2-3 combos per profession-action pair with different headwear
        const combosPerPair = 2 + (deterministicHash(`${profession.id}-${action.id}`) % 2)
        
        for (let i = 0; i < combosPerPair; i++) {
          // Select headwear deterministically
          const headwearIndex = (comboIndex + deterministicHash(`${profession.id}-${action.id}-${i}`)) % headwear.length
          const selectedHeadwear = headwear[headwearIndex]
          
          const titleEn = generateSceneComboTitle(profession.id, action.id, selectedHeadwear.id, comboIndex, 'en')
          const titleZh = generateSceneComboTitle(profession.id, action.id, selectedHeadwear.id, comboIndex, 'zh')
          const miniStoryEn = generateMiniStory(profession.id, action.id, comboIndex, 'en')
          const miniStoryZh = generateMiniStory(profession.id, action.id, comboIndex, 'zh')
          
          sceneCombos.push({
            headwearId: selectedHeadwear.id,
            professionId: profession.id,
            actionSceneId: action.id,
            titleEn,
            titleZh,
            miniStoryEn,
            miniStoryZh,
            promptEn: `${titleEn}. ${miniStoryEn}`,
            promptZh: `${titleZh}。${miniStoryZh}`,
            visualCue: `${selectedHeadwear.visualCue}, ${profession.visualCue}, ${action.visualCue}`,
            paletteHint: `${selectedHeadwear.paletteHint}, ${profession.paletteHint}, ${action.paletteHint}`
          })
          
          comboIndex++
          
          // Stop if we've reached our target
          if (sceneCombos.length >= 75) break
        }
        
        if (sceneCombos.length >= 75) break
      }
      
      if (sceneCombos.length >= 75) break
    }
    
    // Insert scene combos in batches
    const batchSize = 20
    for (let i = 0; i < sceneCombos.length; i += batchSize) {
      const batch = sceneCombos.slice(i, i + batchSize)
      await prisma.sceneCombo.createMany({
        data: batch,
        skipDuplicates: true
      })
    }
    
    console.log(`✅ Successfully seeded ${sceneCombos.length} scene combos`)
  } catch (error) {
    console.error('❌ Error seeding scene combos:', error)
    throw error
  }
}

// Run if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedSceneCombos()
    .then(() => process.exit(0))
    .catch(() => process.exit(1))
}

export { seedSceneCombos }