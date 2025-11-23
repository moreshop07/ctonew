import React, { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { RadioButton } from './RadioButton'
import { optionsConfig } from '@/config/options'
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
  const { t } = useTranslation()

  // Generate available actions based on profession
  const availableActions = useMemo(() => {
    if (!profession) {
      return optionsConfig.action
    }

    // Show all actions, but can be filtered by profession if needed
    // This allows for profession-specific actions in the future
    return optionsConfig.action
  }, [profession])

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
            label={t(option.labelKey)}
            disabled={!profession}
          />
        ))}
      </div>
    </div>
  )
}