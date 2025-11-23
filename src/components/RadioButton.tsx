import React from 'react'
import styles from './RadioButton.module.css'

interface RadioButtonProps {
  id: string
  name: string
  checked: boolean
  onChange: (value: string) => void
  label?: string
  disabled?: boolean
  title?: string
}

export const RadioButton: React.FC<RadioButtonProps> = ({
  id,
  name,
  checked,
  onChange,
  label,
  disabled = false,
  title,
}) => {
  return (
    <label className={styles.container} title={title}>
      <input
        type="radio"
        id={id}
        name={name}
        checked={checked}
        onChange={() => onChange(id)}
        disabled={disabled}
        className={styles.input}
      />
      <span className={styles.radio}></span>
      {label && <span className={styles.label}>{label}</span>}
    </label>
  )
}