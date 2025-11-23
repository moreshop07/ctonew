import { prisma } from '../services/prisma.js'

const headwearData = [
  {
    id: 'red-bow',
    labelEn: 'Red Bow',
    labelZh: '红色蝴蝶结',
    visualCue: 'elegant red ribbon',
    paletteHint: '#FF6B6B, #FFE5E5'
  },
  {
    id: 'blue-bow',
    labelEn: 'Blue Bow',
    labelZh: '蓝色蝴蝶结',
    visualCue: 'calm blue ribbon',
    paletteHint: '#4ECDC4, #E8F8F7'
  },
  {
    id: 'green-bow',
    labelEn: 'Green Bow',
    labelZh: '绿色蝴蝶结',
    visualCue: 'fresh green ribbon',
    paletteHint: '#95E77E, #F0FAED'
  },
  {
    id: 'pink-bow',
    labelEn: 'Pink Bow',
    labelZh: '粉色蝴蝶结',
    visualCue: 'sweet pink ribbon',
    paletteHint: '#FFB3D9, #FFE8F5'
  },
  {
    id: 'gold-bow',
    labelEn: 'Gold Bow',
    labelZh: '金色蝴蝶结',
    visualCue: 'luxurious gold ribbon',
    paletteHint: '#FFD700, #FFF9E6'
  }
]

const professionData = [
  {
    id: 'pharmacist',
    labelEn: 'Pharmacist',
    labelZh: '药剂师',
    visualCue: 'white lab coat, medicine bottles',
    paletteHint: '#FFFFFF, #E8F4FD'
  },
  {
    id: 'nurse',
    labelEn: 'Nurse',
    labelZh: '护士',
    visualCue: 'scrubs, caring smile',
    paletteHint: '#87CEEB, #F0F8FF'
  },
  {
    id: 'doctor',
    labelEn: 'Doctor',
    labelZh: '医生',
    visualCue: 'stethoscope, professional attire',
    paletteHint: '#4169E1, #F0F8FF'
  },
  {
    id: 'lawyer',
    labelEn: 'Lawyer',
    labelZh: '律师',
    visualCue: 'formal suit, briefcase',
    paletteHint: '#2F4F4F, #F5F5F5'
  },
  {
    id: 'engineer',
    labelEn: 'Engineer',
    labelZh: '工程师',
    visualCue: 'hard hat, blueprints',
    paletteHint: '#FF8C00, #FFF8DC'
  }
]

const actionSceneData = [
  {
    id: 'thinking',
    labelEn: 'Thinking',
    labelZh: '思考',
    visualCue: 'pensive expression, hand on chin',
    paletteHint: '#9370DB, #F0E8FF',
    promptFragment: 'deep in thought',
    setting: 'quiet office',
    props: 'notepad, pen',
    mood: 'contemplative',
    motion: 'subtle head tilting'
  },
  {
    id: 'presenting',
    labelEn: 'Presenting',
    labelZh: '演讲',
    visualCue: 'confident stance, gesturing hands',
    paletteHint: '#FF6347, #FFE4E1',
    promptFragment: 'presenting ideas',
    setting: 'conference room',
    props: 'presentation slides, pointer',
    mood: 'enthusiastic',
    motion: 'dynamic gestures'
  },
  {
    id: 'working',
    labelEn: 'Working',
    labelZh: '工作',
    visualCue: 'focused expression, busy hands',
    paletteHint: '#4682B4, #F0F8FF',
    promptFragment: 'diligently working',
    setting: 'workspace',
    props: 'computer, documents',
    mood: 'concentrated',
    motion: 'steady typing'
  },
  {
    id: 'celebrating',
    labelEn: 'Celebrating',
    labelZh: '庆祝',
    visualCue: 'joyful expression, raised arms',
    paletteHint: '#FFD700, #FFFACD',
    promptFragment: 'celebrating success',
    setting: 'festive environment',
    props: 'confetti, champagne',
    mood: 'euphoric',
    motion: 'jumping, dancing'
  },
  {
    id: 'learning',
    labelEn: 'Learning',
    labelZh: '学习',
    visualCue: 'curious expression, book in hand',
    paletteHint: '#32CD32, #F0FFF0',
    promptFragment: 'eagerly learning',
    setting: 'library, classroom',
    props: 'books, notebook',
    mood: 'inquisitive',
    motion: 'page turning, note-taking'
  },
  {
    id: 'helping',
    labelEn: 'Helping',
    labelZh: '帮助',
    visualCue: 'caring expression, helping hands',
    paletteHint: '#FF69B4, #FFF0F5',
    promptFragment: 'helping others',
    setting: 'community space',
    props: 'first aid kit, tools',
    mood: 'compassionate',
    motion: 'gentle assistance'
  }
]

async function seedBaseOptions() {
  try {
    console.log('🌱 Seeding base options...')

    await Promise.all([
      prisma.headwear.createMany({
        data: headwearData,
        skipDuplicates: true
      }),
      prisma.profession.createMany({
        data: professionData,
        skipDuplicates: true
      }),
      prisma.actionScene.createMany({
        data: actionSceneData,
        skipDuplicates: true
      })
    ])

    console.log('✅ Base options seeded successfully')
  } catch (error) {
    console.error('❌ Error seeding base options:', error)
    throw error
  }
}

// Run if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedBaseOptions()
    .then(() => process.exit(0))
    .catch(() => process.exit(1))
}

export { seedBaseOptions }