import type { SelectedElement } from './builderData'

export type FollowUpOption = {
  label: string
  prompt: string
  action?: 'open-logo' | 'upload-logo'
}

export const INITIAL_FOLLOW_UPS: FollowUpOption[] = [
  { label: 'Design a custom logo with A/B options?', prompt: 'Open logo studio', action: 'open-logo' },
  { label: 'Make the hero copy shorter?', prompt: 'Make the hero copy shorter.' },
  { label: 'Add an Our story section below?', prompt: 'Add an About section.' },
]

export function getFollowUpsForLogoTest(): FollowUpOption[] {
  return [
    { label: 'Try a different font or color?', prompt: 'Open logo studio', action: 'open-logo' },
    { label: 'Upload my own logo file instead?', prompt: 'Upload custom logo', action: 'open-logo' },
    { label: 'Match the site accent color to lime?', prompt: 'Make the accent color lime.' },
  ]
}

export function getFollowUpsForLogoChoice(accent: string): FollowUpOption[] {
  return [
    { label: 'Match the site accent to this logo?', prompt: `Make the accent color ${accent}.` },
    { label: 'Try 2 more logo variations?', prompt: 'Open logo studio', action: 'open-logo' },
    { label: 'Make the hero a bit more compact?', prompt: 'Make the hero more compact.' },
  ]
}

export function getFollowUpsForLogoUpload(): FollowUpOption[] {
  return [
    { label: 'Try creating A/B text logos too?', prompt: 'Open logo studio', action: 'open-logo' },
    { label: 'Add an Our story section below?', prompt: 'Add an About section.' },
    { label: 'Refine the hero headline copy?', prompt: 'Make the hero copy shorter.' },
  ]
}

export function getFollowUpsForTurn(prompt: string, selectedItems: SelectedElement[]): FollowUpOption[] {
  const lower = prompt.toLowerCase()

  if (selectedItems.length > 0) {
    const primary = selectedItems[0]
    if (primary.id === 'brand' || primary.id === 'footer-brand') {
      return [
        { label: 'Generate A/B logo options?', prompt: 'Open logo studio', action: 'open-logo' },
        { label: 'Make the logo slightly larger?', prompt: 'Make it bigger' },
        { label: 'Match the page accent to lime?', prompt: 'Make the accent color lime.' },
      ]
    }
    if (primary.kind === 'media') {
      return [
        { label: 'Round the corners on this media?', prompt: 'Make it rounded' },
        { label: 'Try a custom logo next?', prompt: 'Open logo studio', action: 'open-logo' },
        { label: 'Add an Our story section?', prompt: 'Add an About section.' },
      ]
    }
    if (primary.id === 'journeys-grid') {
      return [
        { label: 'Switch to 2 columns?', prompt: 'Switch to 2 columns' },
        { label: 'Try stacked rows instead?', prompt: 'Switch to stacked rows' },
        { label: 'Design a matching brand logo?', prompt: 'Open logo studio', action: 'open-logo' },
      ]
    }
    return [
      { label: 'Tighten the hero copy too?', prompt: 'Make the hero copy shorter.' },
      { label: 'Test a new accent color?', prompt: 'Make the accent color lavender.' },
      { label: 'Create a custom logo with A/B picks?', prompt: 'Open logo studio', action: 'open-logo' },
    ]
  }

  if (/\b(color|accent|lavender|blue|pink|peach|lime|gold)\b/.test(lower)) {
    return [
      { label: 'Design a custom logo in this style?', prompt: 'Open logo studio', action: 'open-logo' },
      { label: 'Make the hero copy shorter?', prompt: 'Make the hero copy shorter.' },
      { label: 'Add an Our story section?', prompt: 'Add an About section.' },
    ]
  }

  if (/\b(about|story|section)\b/.test(lower)) {
    return [
      { label: 'Make the hero more compact?', prompt: 'Make the hero more compact.' },
      { label: 'Try a fresh accent color?', prompt: 'Make the accent color blue.' },
      { label: 'Create A/B logo options for the header?', prompt: 'Open logo studio', action: 'open-logo' },
    ]
  }

  if (/\b(headline|subtitle|copy|short|concise)\b/.test(lower)) {
    return [
      { label: 'Try a bolder accent color?', prompt: 'Make the accent color lime.' },
      { label: 'Make a taller cinematic hero?', prompt: 'Make a taller hero.' },
      { label: 'Design 2 A/B logos to match?', prompt: 'Open logo studio', action: 'open-logo' },
    ]
  }

  return [
    { label: 'Create A/B logo options?', prompt: 'Open logo studio', action: 'open-logo' },
    { label: 'Switch accent color to lavender?', prompt: 'Make the accent color lavender.' },
    { label: 'Add an Our story section?', prompt: 'Add an About section.' },
  ]
}
