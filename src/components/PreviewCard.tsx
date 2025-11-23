import React, { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { optionsConfig } from '@/config/options'
import styles from './PreviewCard.module.css'

interface PreviewCardProps {
  headwear: string[]
  profession: string
  action: string
}

export const PreviewCard: React.FC<PreviewCardProps> = ({
  headwear,
  profession,
  action,
}) => {
  const { t } = useTranslation()

  const headwearLabels = useMemo(() => {
    return headwear.map((id) => {
      const option = optionsConfig.headwear.find((opt) => opt.id === id)
      return option ? t(option.labelKey) : id
    })
  }, [headwear, t])

  const professionLabel = useMemo(() => {
    const option = optionsConfig.profession.find((opt) => opt.id === profession)
    return option ? t(option.labelKey) : profession
  }, [profession, t])

  const actionLabel = useMemo(() => {
    const option = optionsConfig.action.find((opt) => opt.id === action)
    return option ? t(option.labelKey) : action
  }, [action, t])

  const hasSelection = headwear.length > 0 && profession && action

  return (
    <div className={styles.previewCard}>
      <div className={styles.header}>
        <h2 className={styles.title}>{t('preview.title')}</h2>
        <p className={styles.subtitle}>{t('preview.summary')}</p>
      </div>

      {!hasSelection ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>✨</div>
          <p className={styles.emptyMessage}>{t('preview.noSelection')}</p>
        </div>
      ) : (
        <div className={styles.previewContent}>
          <div className={styles.previewItem}>
            <span className={styles.label}>{t('preview.headwear', {
              value: headwearLabels.join(', '),
            })}</span>
          </div>
          <div className={styles.previewItem}>
            <span className={styles.label}>{t('preview.profession', {
              value: professionLabel,
            })}</span>
          </div>
          <div className={styles.previewItem}>
            <span className={styles.label}>{t('preview.action', {
              value: actionLabel,
            })}</span>
          </div>

          <div className={styles.characterVisualization}>
            <div className={styles.characterCard}>
              <div className={styles.characterEmoji}>👤</div>
              <div className={styles.characterName}>{professionLabel}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}