import React, { useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { HeadwearSelector } from './HeadwearSelector'
import { ProfessionSelector } from './ProfessionSelector'
import { ActionSelector } from './ActionSelector'
import { PreviewCard } from './PreviewCard'
import { Button } from './Button'
import styles from './SelectorUI.module.css'

export const SelectorUI: React.FC = () => {
  const { t } = useTranslation()
  const [selectedHeadwear, setSelectedHeadwear] = useState<string[]>([])
  const [selectedProfession, setSelectedProfession] = useState<string>('')
  const [selectedAction, setSelectedAction] = useState<string>('')
  const [isGenerating, setIsGenerating] = useState(false)

  const canGenerate = selectedHeadwear.length > 0 && selectedProfession && selectedAction

  const handleGenerate = useCallback(async () => {
    if (!canGenerate) return

    setIsGenerating(true)
    try {
      // Simulate generation process
      await new Promise((resolve) => setTimeout(resolve, 2000))
      
      // Trigger generation event with the selected options
      const generationData = {
        headwear: selectedHeadwear,
        profession: selectedProfession,
        action: selectedAction,
        timestamp: new Date().toISOString(),
      }
      
      // Log for demonstration
      console.log('Generating character:', generationData)
      
      // Dispatch custom event or call API
      window.dispatchEvent(
        new CustomEvent('character:generate', { detail: generationData })
      )
    } finally {
      setIsGenerating(false)
    }
  }, [selectedHeadwear, selectedProfession, selectedAction, canGenerate])

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.header}>
          <h1 className={styles.mainTitle}>{t('common.title')}</h1>
          <p className={styles.mainDescription}>{t('common.selectOptions')}</p>
        </div>

        <div className={styles.mainGrid}>
          <div className={styles.selectorsPanel}>
            <HeadwearSelector
              selected={selectedHeadwear}
              onChange={setSelectedHeadwear}
            />
            <ProfessionSelector
              selected={selectedProfession}
              onChange={setSelectedProfession}
            />
            <ActionSelector
              selected={selectedAction}
              onChange={setSelectedAction}
              profession={selectedProfession}
            />
          </div>

          <div className={styles.previewPanel}>
            <PreviewCard
              headwear={selectedHeadwear}
              profession={selectedProfession}
              action={selectedAction}
            />
          </div>
        </div>

        <div className={styles.footer}>
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={handleGenerate}
            disabled={!canGenerate || isGenerating}
          >
            {isGenerating ? '生成中...' : t('common.generateAction')}
          </Button>
          {!canGenerate && (
            <p className={styles.hint}>
              {selectedHeadwear.length === 0 && t('headwear.description')}
              {selectedHeadwear.length > 0 && !selectedProfession && t('profession.description')}
              {selectedHeadwear.length > 0 && selectedProfession && !selectedAction && t('action.description')}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}