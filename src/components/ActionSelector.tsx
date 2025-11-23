import React, { useMemo, useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { RadioButton } from './RadioButton'
import { api, type ActionSceneOption } from '@/services/api'
import styles from './Selector.module.css'

interface ActionSelectorProps {
  selected: string
  onChange: (selected: string) => void
  profession?: string
}

export const ActionSelector: React.FC<ActionSelectorProps> = ({
  selected,
  onChange,
  profession,
}) => {
  const { t, i18n } = useTranslation()
  const [actions, setActions] = useState<ActionSceneOption[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Fetch actions from API
  useEffect(() => {
    const fetchActions = async () => {
      try {
        setLoading(true)
        setError(null)
        const options = await api.getOptions()
        setActions(options.actionScene)
      } catch (err) {
        console.error('Failed to fetch actions:', err)
        setError('Failed to load actions')
      } finally {
        setLoading(false)
      }
    }

    fetchActions()
  }, [])

  // Generate available actions based on profession
  const availableActions = useMemo(() => {
    if (!profession) {
      return actions
    }

    // Show all actions, but can be filtered by profession if needed
    // This allows for profession-specific actions in the future
    return actions
  }, [actions, profession])

  // Get localized label for action
  const getActionLabel = (action: ActionSceneOption) => {
    const currentLang = i18n.language
    if (currentLang === 'zh' && action.labelZh) {
      return action.labelZh
    }
    return action.labelEn
  }

  if (loading) {
    return (
      <div className={styles.selectorContainer}>
        <div className={styles.selectorHeader}>
          <h3 className={styles.selectorTitle}>{t('action.label')}</h3>
          <p className={styles.selectorDescription}>{t('action.description')}</p>
        </div>
        <div className={styles.loadingState}>
          <p>Loading actions...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={styles.selectorContainer}>
        <div className={styles.selectorHeader}>
          <h3 className={styles.selectorTitle}>{t('action.label')}</h3>
          <p className={styles.selectorDescription}>{t('action.description')}</p>
        </div>
        <div className={styles.errorState}>
          <p>{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.selectorContainer}>
      <div className={styles.selectorHeader}>
        <h3 className={styles.selectorTitle}>{t('action.label')}</h3>
        <p className={styles.selectorDescription}>{t('action.description')}</p>
      </div>
      <div className={styles.optionsGrid}>
        {availableActions.map((option) => (
          <RadioButton
            key={option.id}
            id={`action-${option.id}`}
            name="action"
            checked={selected === option.id}
            onChange={() => onChange(option.id)}
            label={getActionLabel(option)}
            disabled={!profession}
            title={`${option.setting ? `Setting: ${option.setting}` : ''}${option.mood ? ` | Mood: ${option.mood}` : ''}${option.motion ? ` | Motion: ${option.motion}` : ''}`} // Show metadata as tooltip
          />
        ))}
      </div>
    </div>
  )
}