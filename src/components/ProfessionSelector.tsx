import React from 'react'
import { useTranslation } from 'react-i18next'
import { RadioButton } from './RadioButton'
import { optionsConfig } from '@/config/options'
import styles from './Selector.module.css'

interface ProfessionSelectorProps {
  selected: string
  onChange: (selected: string) => void
}

export const ProfessionSelector: React.FC<ProfessionSelectorProps> = ({
  selected,
  onChange,
}) => {
  const { t } = useTranslation()

  return (
    <div className={styles.selectorContainer}>
      <div className={styles.selectorHeader}>
        <h3 className={styles.selectorTitle}>{t('profession.label')}</h3>
        <p className={styles.selectorDescription}>{t('profession.description')}</p>
      </div>
      <div className={styles.optionsGrid}>
        {optionsConfig.profession.map((option) => (
          <RadioButton
            key={option.id}
            id={`profession-${option.id}`}
            name="profession"
            checked={selected === option.id}
            onChange={() => onChange(option.id)}
            label={t(option.labelKey)}
          />
        ))}
      </div>
    </div>
  )
}