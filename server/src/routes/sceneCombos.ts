import { Router } from 'express'
import { prisma } from '../services/prisma.js'
import type { SceneComboResponse, SceneCombosQuery } from '../types/api.js'

const router = Router()

router.get('/', async (req, res) => {
  try {
    const {
      profession,
      headwear,
      actionScene,
      limit = 50,
      offset = 0
    } = req.query as SceneCombosQuery

    const where: any = {}
    
    if (profession) {
      where.professionId = profession
    }
    if (headwear) {
      where.headwearId = headwear
    }
    if (actionScene) {
      where.actionSceneId = actionScene
    }

    const [sceneCombos, total] = await Promise.all([
      prisma.sceneCombo.findMany({
        where,
        include: {
          headwear: true,
          profession: true,
          actionScene: true
        },
        orderBy: { createdAt: 'desc' },
        take: Number(limit),
        skip: Number(offset)
      }),
      prisma.sceneCombo.count({ where })
    ])

    const response: SceneComboResponse[] = sceneCombos.map(combo => ({
      id: combo.id,
      titleEn: combo.titleEn,
      titleZh: combo.titleZh,
      miniStoryEn: combo.miniStoryEn,
      miniStoryZh: combo.miniStoryZh,
      promptEn: combo.promptEn,
      promptZh: combo.promptZh,
      visualCue: combo.visualCue,
      paletteHint: combo.paletteHint,
      headwear: {
        id: combo.headwear.id,
        labelEn: combo.headwear.labelEn,
        labelZh: combo.headwear.labelZh,
        visualCue: combo.headwear.visualCue,
        paletteHint: combo.headwear.paletteHint
      },
      profession: {
        id: combo.profession.id,
        labelEn: combo.profession.labelEn,
        labelZh: combo.profession.labelZh,
        visualCue: combo.profession.visualCue,
        paletteHint: combo.profession.paletteHint
      },
      actionScene: {
        id: combo.actionScene.id,
        labelEn: combo.actionScene.labelEn,
        labelZh: combo.actionScene.labelZh,
        visualCue: combo.actionScene.visualCue,
        paletteHint: combo.actionScene.paletteHint,
        promptFragment: combo.actionScene.promptFragment,
        setting: combo.actionScene.setting,
        props: combo.actionScene.props,
        mood: combo.actionScene.mood,
        motion: combo.actionScene.motion
      }
    }))

    res.json({
      data: response,
      pagination: {
        total,
        limit: Number(limit),
        offset: Number(offset),
        hasMore: Number(offset) + Number(limit) < total
      }
    })
  } catch (error) {
    console.error('Error fetching scene combos:', error)
    res.status(500).json({ error: 'Failed to fetch scene combos' })
  }
})

export { router as sceneCombosRouter }