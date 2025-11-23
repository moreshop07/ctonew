import React from 'react'
import { useTranslation } from 'react-i18next'
import { Checkbox } from './Checkbox'
import { optionsConfig } from '@/config/options'
import styles from './Selector.module.css'

interface HeadwearSelectorProps {
  selected: string[]
  onChange: (selected: string[]) => void
}

export const HeadwearSelector: React.FC<HeadwearSelectorProps> = ({
  selected,
  onChange,
}) => {
  const { t } = useTranslation()

  const handleChange = (optionId: string, isChecked: boolean) => {
    if (isChecked) {
      onChange([...selected, optionId])
    } else {
      onChange(selected.filter((id) => id !== optionId))
    }
  }

  return (
    <div className={styles.selectorContainer}>
      <div className={styles.selectorHeader}>
        <h3 className={styles.selectorTitle}>{t('headwear.label')}</h3>
        <p className={styles.selectorDescription}>{t('headwear.description')}</p>
      </div>
      <div className={styles.optionsGrid}>
        {optionsConfig.headwear.map((option) => (
          <Checkbox
            key={option.id}
            id={`headwear-${option.id}`}
            checked={selected.includes(option.id)}
            onChange={(isChecked) => handleChange(option.id, isChecked)}
            label={t(option.labelKey)}
          />
        ))}
      </div>
    </div>
  )
}