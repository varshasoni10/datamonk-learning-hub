// Curated earthy editorial color tokens assigned to each real curriculum2 module
// so every track has an unmistakable, warm human-designed visual identity.

export const MODULE_THEMES = {
  '01_foundation': {
    spine: '#111827',
    softBg: '#EAF1EE',
    text: '#111827',
    dot: '#1F5146',
    tag: 'Core',
  },
  '02_python_backend': {
    spine: '#2D5A3D',
    softBg: '#ECF3EE',
    text: '#224730',
    dot: '#2D6A43',
    tag: 'Backend',
  },
  '03_data_engg': {
    spine: '#254E68',
    softBg: '#EAF0F4',
    text: '#1F4156',
    dot: '#2B6284',
    tag: 'Data',
  },
  '04_gen_ai': {
    spine: '#7C4D25',
    softBg: '#F6EFE8',
    text: '#6A401E',
    dot: '#A4622B',
    tag: 'AI',
  },
  '05_cybersecurity': {
    spine: '#7A2E2E',
    softBg: '#F6ECEC',
    text: '#682424',
    dot: '#9B3A3A',
    tag: 'Security',
  },
  '05_iot': {
    spine: '#9A631B',
    softBg: '#F8F1E5',
    text: '#7D5014',
    dot: '#B8761F',
    tag: 'Edge',
  },
  '07_genai_app': {
    spine: '#2D5957',
    softBg: '#EAF2F1',
    text: '#224745',
    dot: '#35726F',
    tag: 'LLM Apps',
  },
  '08_devops': {
    spine: '#3E4C59',
    softBg: '#ECEFF2',
    text: '#323E49',
    dot: '#4E6070',
    tag: 'Infra',
  },
  '99_career_services': {
    spine: '#5A4A42',
    softBg: '#F2EFEC',
    text: '#4A3D36',
    dot: '#766156',
    tag: 'Career',
  },
}

const DEFAULT_THEME = {
  spine: '#111827',
  softBg: '#EAF1EE',
  text: '#111827',
  dot: '#1F5146',
  tag: 'Track',
}

export function getModuleTheme(moduleId) {
  return MODULE_THEMES[moduleId] || DEFAULT_THEME
}
