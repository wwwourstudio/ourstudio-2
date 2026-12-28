import { getReadableTextColor, type ElementStyle, type SelectedElement, type Site } from './builderData'

export type ABVariant = {
  title: string
  summary: string
  swatch?: string
  site: Site
}

const COMPLEMENT_ACCENTS: Record<string, { hex: string; name: string }> = {
  '#dbc5ff': { hex: '#7dd3fc', name: 'sky blue' },
  '#7dd3fc': { hex: '#e6f66a', name: 'electric lime' },
  '#e6f66a': { hex: '#dbc5ff', name: 'soft lavender' },
  '#ffb9d4': { hex: '#fdba74', name: 'warm peach' },
  '#fdba74': { hex: '#e6f66a', name: 'electric lime' },
  '#86efac': { hex: '#7dd3fc', name: 'sky blue' },
  '#fde047': { hex: '#ffb9d4', name: 'soft rose' },
}

export function buildPageABVariant(
  baseSite: Site,
  primarySite: Site,
  changes: Partial<Site>,
  prompt: string,
): ABVariant {
  // Accent color alternative
  if (changes.accent) {
    const alt = COMPLEMENT_ACCENTS[changes.accent.toLowerCase()] ?? { hex: '#dbc5ff', name: 'soft lavender' }
    return {
      title: `Bold ${alt.name}`,
      summary: `Try ${alt.hex} accent with auto-contrast buttons`,
      swatch: alt.hex,
      site: { ...primarySite, accent: alt.hex },
    }
  }

  // Headline / subtitle alternative
  if (changes.title || changes.subtitle) {
    const isShorten = /shorter|concise|refine copy/i.test(prompt)
    return {
      title: isShorten ? 'Editorial punch' : 'Minimal rewrite',
      summary: isShorten
        ? '“Wild places.\nBetter company.” with concise subhead'
        : '“Go further.” with tighter hero spacing',
      site: {
        ...primarySite,
        title: isShorten ? 'Wild places.\nBetter company.' : 'Go further.',
        subtitle: isShorten
          ? 'Local-led journeys across remote mountains and coastlines.'
          : 'Small groups, quiet trails, unforgettable light.',
        compact: !primarySite.compact,
      },
    }
  }

  // About section toggle alternative
  if (typeof changes.about === 'boolean') {
    const altOverrides = { ...primarySite.textOverrides }
    if (changes.about) {
      altOverrides['about-title'] = 'Built for curious travelers.'
      altOverrides['about-body'] =
        'Every trip is paced for discovery — small groups, trusted local guides, and zero rush from trailhead to summit.'
    }
    return {
      title: changes.about ? 'Warm story + compact hero' : 'Minimal hero focus',
      summary: changes.about
        ? 'Adds Our story with alternate copy and tighter hero'
        : 'Removes Our story and expands hero breathing room',
      site: {
        ...primarySite,
        compact: changes.about ? true : false,
        textOverrides: altOverrides,
      },
    }
  }

  // Compact / taller hero alternative
  if (typeof changes.compact === 'boolean') {
    const heroStyle: ElementStyle = {
      ...(primarySite.styles['section-hero'] ?? {}),
      padding: changes.compact ? '36px 5% 32px' : '72px 5% 60px',
    }
    return {
      title: changes.compact ? 'Compact + centered copy' : 'Cinematic + bold padding',
      summary: changes.compact
        ? 'Tighter hero frame with balanced padding'
        : 'Extra vertical presence for the hero cover photo',
      site: {
        ...primarySite,
        styles: { ...primarySite.styles, 'section-hero': heroStyle },
      },
    }
  }

  // General fallback: clean contrast & accent variation
  const fallbackAccent = baseSite.accent === '#e6f66a' ? '#dbc5ff' : '#e6f66a'
  return {
    title: 'Alternate contrast',
    summary: `Same layout paired with ${fallbackAccent} accent`,
    swatch: fallbackAccent,
    site: { ...primarySite, accent: fallbackAccent },
  }
}

export function buildElementABVariant(
  primarySite: Site,
  selectedItems: SelectedElement[],
  prompt: string,
): ABVariant {
  const nextStyles = { ...primarySite.styles }
  const nextOverrides = { ...primarySite.textOverrides }
  const first = selectedItems[0]
  let title = 'Refined variation'
  let summary = 'Softer contrast & spacing tweak'
  let swatch: string | undefined

  if (first.id === 'journeys-grid') {
    const curCols = nextStyles['journeys-grid']?.gridColumns || '3'
    const altCols = curCols === '2' ? '3' : curCols === '3' ? '2' : '2'
    nextStyles['journeys-grid'] = { ...(nextStyles['journeys-grid'] ?? {}), gridColumns: altCols }
    title = `${altCols}-column grid`
    summary = `Alternate ${altCols}-column card arrangement`
  } else if (first.id.includes('cta')) {
    const altBg = primarySite.accent === '#e6f66a' ? '#dbc5ff' : '#e6f66a'
    const autoText = getReadableTextColor(altBg)
    nextStyles[first.id] = {
      ...(nextStyles[first.id] ?? {}),
      backgroundColor: altBg,
      color: autoText,
      borderRadius: '999px',
      padding: '0 22px',
    }
    swatch = altBg
    title = 'Pill accent button'
    summary = `Rounded pill in ${altBg} with auto-contrast text`
  } else if (first.kind === 'media') {
    nextStyles[first.id] = {
      ...(nextStyles[first.id] ?? {}),
      borderRadius: '18px',
      filter: 'contrast(1.1) saturate(1.18)',
    }
    title = 'Rounded + vivid'
    summary = 'Adds 18px corners and subtle vivid grading'
  } else if (first.kind === 'container') {
    const curBg = nextStyles[first.id]?.backgroundColor
    const altBg = curBg === '#141414' ? '#1e293b' : '#141414'
    const autoText = getReadableTextColor(altBg)
    nextStyles[first.id] = {
      ...(nextStyles[first.id] ?? {}),
      backgroundColor: altBg,
      color: autoText,
      padding: '40px 6%',
    }
    swatch = altBg
    title = altBg === '#141414' ? 'Studio dark surface' : 'Deep slate surface'
    summary = `${altBg} fill with auto-contrast text & spacious padding`
  } else {
    const altColor = /\blime\b/i.test(prompt) ? '#dbc5ff' : '#e6f66a'
    nextStyles[first.id] = {
      ...(nextStyles[first.id] ?? {}),
      color: altColor,
      letterSpacing: '-0.02em',
    }
    swatch = altColor
    title = altColor === '#e6f66a' ? 'Electric lime tone' : 'Soft lavender tone'
    summary = `Alternate ${altColor} ink with tighter tracking`
  }

  return {
    title,
    summary,
    swatch,
    site: { ...primarySite, styles: nextStyles, textOverrides: nextOverrides },
  }
}
