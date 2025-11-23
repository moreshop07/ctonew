export interface Option {
  id: string
  labelKey: string
}

export interface OptionsConfig {
  headwear: Option[]
  profession: Option[]
  action: Option[]
}

export const optionsConfig: OptionsConfig = {
  headwear: [
    { id: 'redBow', labelKey: 'headwear.options.redBow' },
    { id: 'blueBow', labelKey: 'headwear.options.blueBow' },
    { id: 'greenBow', labelKey: 'headwear.options.greenBow' },
    { id: 'pinkBow', labelKey: 'headwear.options.pinkBow' },
    { id: 'goldBow', labelKey: 'headwear.options.goldBow' },
  ],
  profession: [
    { id: 'pharmacist', labelKey: 'profession.options.pharmacist' },
    { id: 'nurse', labelKey: 'profession.options.nurse' },
    { id: 'doctor', labelKey: 'profession.options.doctor' },
    { id: 'lawyer', labelKey: 'profession.options.lawyer' },
    { id: 'engineer', labelKey: 'profession.options.engineer' },
  ],
  action: [
    { id: 'thinking', labelKey: 'action.options.thinking' },
    { id: 'presenting', labelKey: 'action.options.presenting' },
    { id: 'working', labelKey: 'action.options.working' },
    { id: 'celebrating', labelKey: 'action.options.celebrating' },
    { id: 'learning', labelKey: 'action.options.learning' },
    { id: 'helping', labelKey: 'action.options.helping' },
  ],
}