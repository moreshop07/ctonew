import { Router } from 'express'
import { prisma } from '../services/prisma.js'
import type { OptionsResponse } from '../types/api.js'

const router = Router()

router.get('/', async (req, res) => {
  try {
    const [headwear, profession, actionScene] = await Promise.all([
      prisma.headwear.findMany({
        orderBy: { labelEn: 'asc' }
      }),
      prisma.profession.findMany({
        orderBy: { labelEn: 'asc' }
      }),
      prisma.actionScene.findMany({
        orderBy: { labelEn: 'asc' }
      })
    ])

    const response: OptionsResponse = {
      headwear: headwear.map(hw => ({
        id: hw.id,
        labelEn: hw.labelEn,
        labelZh: hw.labelZh,
        visualCue: hw.visualCue,
        paletteHint: hw.paletteHint
      })),
      profession: profession.map(p => ({
        id: p.id,
        labelEn: p.labelEn,
        labelZh: p.labelZh,
        visualCue: p.visualCue,
        paletteHint: p.paletteHint
      })),
      actionScene: actionScene.map(as => ({
        id: as.id,
        labelEn: as.labelEn,
        labelZh: as.labelZh,
        visualCue: as.visualCue,
        paletteHint: as.paletteHint,
        promptFragment: as.promptFragment,
        setting: as.setting,
        props: as.props,
        mood: as.mood,
        motion: as.motion
      }))
    }

    res.json(response)
  } catch (error) {
    console.error('Error fetching options:', error)
    res.status(500).json({ error: 'Failed to fetch options' })
  }
})

export { router as optionsRouter }