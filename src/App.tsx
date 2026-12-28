import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { buildElementABVariant, buildPageABVariant } from './abVariants'
import { ChangeABCard } from './ChangeABCard'
import { EditInspector } from './EditInspector'
import {
  getFollowUpsForLogoChoice,
  getFollowUpsForLogoTest,
  getFollowUpsForLogoUpload,
  getFollowUpsForTurn,
  INITIAL_FOLLOW_UPS,
  type FollowUpOption,
} from './followUps'
import { LogoABCard } from './LogoABCard'
import { type CustomLogoSpec, type LogoPairRequest } from './logoStudio'
import { LogoStudioPanel } from './LogoStudioPanel'
import { createDefaultProject, loadProjectsState, saveProjectsState, type ProjectRecord } from './projectStorage'
import { ThinkingTodo, type TodoRunState } from './ThinkingTodo'
import { WaveguideBackground } from './WaveguideBackground'
import {
  assets,
  documentFor,
  getElementLabel,
  getParentElementId,
  original,
  reorderArray,
  revisePage,
  reviseSelectedElement,
  sectionLabels,
  suggestions,
  type ElementAnimation,
  type ElementStyle,
  type HeroBlockId,
  type LogEntry,
  type LogFilter,
  type LogLevel,
  type Message,
  type SectionId,
  type SelectedElement,
  type Site,
  type Version,
} from './builderData'

const icons = {
  logo: 'M12 1v22M1 12h22M4.2 4.2l15.6 15.6M19.8 4.2 4.2 19.8',
  sparkle: 'M12 2c.8 6 3 8.2 9 9-6 .8-8.2 3-9 9-.8-6-3-8.2-9-9 6-.8 8.2-3 9-9Zm7 14v6m-3-3h6',
  monitor: 'M3 4h18v13H3zM8 21h8m-4-4v4',
  phone: 'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm4 17h2',
  expand: 'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5',
  collapse: 'M3 8h5V3m13 5h-5V3M8 21v-5H3m13 5v-5h5',
  refresh: 'M20 7a9 9 0 1 0 1 8m-1-12v5h-5',
  check: 'm5 12 4 4L19 6',
  layers: 'm12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5',
  history: 'M3 12a9 9 0 1 1 2.6 6.4M3 6v6h6m3-5v5l3 2',
  download: 'M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5',
  chevron: 'm7 10 5 5 5-5',
  up: 'M12 19V5m-6 6 6-6 6 6',
  diagonal: 'M6 18 18 6M8 6h10v10',
  globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM2 12h20M12 2c5 5 5 15 0 20-5-5-5-15 0-20Z',
  close: 'm6 6 12 12M18 6 6 18',
  palette: 'M21 12a9 9 0 1 0-9 9h1.5a2 2 0 0 0 1.4-3.4 1.5 1.5 0 0 1 1.1-2.6h2a3 3 0 0 0 3-3ZM7 11h.01M10 7h.01M15 7h.01M7 15h.01',
  text: 'M4 6V4h16v2M12 4v16m-4 0h8',
  plus: 'M12 5v14M5 12h14',
  panel: 'M3 4h18v16H3zM9 4v16',
  error: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM15 9l-6 6m0-6 6 6',
  warning: 'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0ZM12 9v4m0 4h.01',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM12 16v-4m0-4h.01',
  trash: 'M3 6h18M8 6V4h8v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m5 5v6m4-6v6',
  image: 'M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5Zm5.5 5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM21 15l-5-5L5 21',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9c.2.6.8 1 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4m7 14 5-5-5-5m5 5H9',
}

function Icon({ name, size = 18, pathStroke }: { name: keyof typeof icons; size?: number; pathStroke?: string }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.65} strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d={icons[name]} stroke={pathStroke} /></svg>
}

const iconButton = 'inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-raised hover:text-white'
const minimalIcon = 'inline-flex size-8 items-center justify-center rounded-md text-muted/50 transition-colors hover:text-white aria-pressed:text-white'

function formatTime() {
  return new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

function Assistant({ children }: { children: ReactNode }) {
  return <div className="flex items-start gap-3">
    <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-line bg-shell text-accent"><Icon name="sparkle" size={16} /></span>
    <div className="min-w-0 flex-1 pt-1"><div className="mb-2 text-sm font-semibold text-white">OurStudio</div>{children}</div>
  </div>
}

export default function App() {
  const [initialStore] = useState(() => loadProjectsState())
  const [projects, setProjects] = useState<ProjectRecord[]>(initialStore.projects)
  const [activeProjectId, setActiveProjectId] = useState<string>(initialStore.activeId)
  const activeProject = projects.find(p => p.id === activeProjectId) ?? projects[0]

  const [versions, setVersions] = useState<Version[]>(activeProject.versions)
  const [current, setCurrent] = useState<number>(activeProject.current)
  const [messages, setMessages] = useState<Message[]>(activeProject.messages)
  const [prompt, setPrompt] = useState('')
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [mobilePanel, setMobilePanel] = useState<'chat' | 'preview'>('preview')
  const [expanded, setExpanded] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [selectedItems, setSelectedItems] = useState<SelectedElement[]>([])
  const selected = selectedItems[selectedItems.length - 1] ?? null
  const [revision, setRevision] = useState(0)
  const [wavePulse, setWavePulse] = useState(0)
  const [notice, setNotice] = useState('')
  const [exporting, setExporting] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [projectsOpen, setProjectsOpen] = useState(false)
  const [newProjectName, setNewProjectName] = useState('')
  const [hoverPreviewSite, setHoverPreviewSite] = useState<Site | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [logFilter, setLogFilter] = useState<LogFilter>('all')
  const [composerDragActive, setComposerDragActive] = useState(false)
  const [composerFocused, setComposerFocused] = useState(false)
  const [logoStudioOpen, setLogoStudioOpen] = useState(false)
  const [pendingAttachment, setPendingAttachment] = useState<{ name: string; kind: 'image' | 'video'; file: File } | null>(null)
  const [activeRun, setActiveRun] = useState<{ prompt: string; target?: string; run: TodoRunState } | null>(null)
  const runTimersRef = useRef<number[]>([])
  const runIntervalRef = useRef<number | null>(null)
  const [logs, setLogs] = useState<LogEntry[]>(() => [
    { id: 1, level: 'info', source: 'Preview', message: `Rendered ${activeProject.name} draft (Version ${activeProject.current + 1}).`, time: formatTime() },
  ])
  const nextLogId = useRef(2)
  const dragDepthRef = useRef(0)
  const accountRef = useRef<HTMLDivElement>(null)
  const projectsRef = useRef<HTMLDivElement>(null)
  const chat = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const mediaInputRef = useRef<HTMLInputElement>(null)
  const site = versions[Math.min(current, versions.length - 1)]?.site ?? original

  const siteRef = useRef(site)
  siteRef.current = site
  const versionsRef = useRef(versions)
  versionsRef.current = versions
  const selectedRef = useRef(selected)
  selectedRef.current = selected
  const selectedItemsRef = useRef(selectedItems)
  selectedItemsRef.current = selectedItems
  const editModeRef = useRef(editMode)
  editModeRef.current = editMode

  function setSelectedSingle(next: SelectedElement | null) {
    const items = next ? [next] : []
    setSelectedItems(items)
    iframeRef.current?.contentWindow?.postMessage({ type: 'os-set-selected', ids: items.map(item => item.id) }, '*')
  }

  function patchSelectedItem(id: string, updater: (item: SelectedElement) => SelectedElement) {
    setSelectedItems(prev => prev.map(item => (item.id === id ? updater(item) : item)))
  }

  function removeSelectedItem(id: string) {
    setSelectedItems(prev => {
      const next = prev.filter(item => item.id !== id)
      iframeRef.current?.contentWindow?.postMessage({ type: 'os-set-selected', ids: next.map(item => item.id) }, '*')
      return next
    })
  }

  function focusSelectedItem(id: string) {
    setSelectedItems(prev => {
      const match = prev.find(item => item.id === id)
      if (!match) return prev
      const next = [...prev.filter(item => item.id !== id), match]
      return next
    })
  }

  // Sync active project state into projects list and persist to localStorage
  useEffect(() => {
    setProjects(prev => {
      const next = prev.map(p =>
        p.id === activeProjectId
          ? { ...p, versions, current, messages, updatedAt: formatTime() }
          : p,
      )
      saveProjectsState(next, activeProjectId)
      return next
    })
  }, [versions, current, messages, activeProjectId])

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (accountOpen && accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setAccountOpen(false)
      }
      if (projectsOpen && projectsRef.current && !projectsRef.current.contains(event.target as Node)) {
        setProjectsOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAccountOpen(false)
        setProjectsOpen(false)
        setHistoryOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [accountOpen, projectsOpen])

  function switchProject(projectId: string) {
    const target = projects.find(p => p.id === projectId)
    if (!target || target.id === activeProjectId) {
      setProjectsOpen(false)
      return
    }
    setActiveProjectId(target.id)
    setVersions(target.versions)
    setCurrent(Math.min(target.current, target.versions.length - 1))
    setMessages(target.messages)
    setSelectedItems([])
    setEditMode(false)
    setEditDirty(false)
    setHoverPreviewSite(null)
    setRevision(r => r + 1)
    setProjectsOpen(false)
    setNotice(`Switched to ${target.name}.`)
    addLog('info', 'Project', `Opened ${target.name} (V${target.current + 1}).`)
  }

  function createProject() {
    const name = newProjectName.trim() || `Draft ${projects.length + 1}`
    const created = createDefaultProject(name, { ...original, textOverrides: { brand: name.toUpperCase(), 'footer-brand': name.toUpperCase() } })
    const next = [created, ...projects]
    setProjects(next)
    setActiveProjectId(created.id)
    setVersions(created.versions)
    setCurrent(0)
    setMessages([])
    setSelectedItems([])
    setEditMode(false)
    setEditDirty(false)
    setHoverPreviewSite(null)
    setNewProjectName('')
    setProjectsOpen(false)
    setRevision(r => r + 1)
    saveProjectsState(next, created.id)
    setNotice(`Created ${created.name}.`)
    addLog('info', 'Project', `Created new project ${created.name}.`)
  }

  function deleteProject(projectId: string) {
    if (projects.length <= 1) return
    const target = projects.find(p => p.id === projectId)
    const remaining = projects.filter(p => p.id !== projectId)
    setProjects(remaining)
    const nextActive = activeProjectId === projectId ? remaining[0] : remaining.find(p => p.id === activeProjectId) ?? remaining[0]
    if (activeProjectId === projectId) {
      setActiveProjectId(nextActive.id)
      setVersions(nextActive.versions)
      setCurrent(Math.min(nextActive.current, nextActive.versions.length - 1))
      setMessages(nextActive.messages)
      setSelectedItems([])
      setRevision(r => r + 1)
    }
    saveProjectsState(remaining, nextActive.id)
    setNotice(`Deleted ${target?.name ?? 'project'}.`)
  }

  function addJourneyCard() {
    const currentSite = siteRef.current
    const idx = currentSite.journeys.length + 1
    const newId = `trip-${Date.now().toString(36)}`
    const imageIndex = ((currentSite.journeys.length) % 3) + 1
    const nextTrip = {
      id: newId,
      place: 'NORWAY',
      name: `New Journey ${idx}`,
      details: '5 days · Expedition',
      alt: 'Scenic mountain journey landscape',
      body: 'Explore quiet valleys, alpine passes, and coastal trails with local guides.',
      imageIndex,
    }
    commitSite({ ...currentSite, journeys: [...currentSite.journeys, nextTrip] }, `Added ${nextTrip.name}`, 'Layout')
    setNotice(`Added ${nextTrip.name}.`)
  }

  function duplicateJourneyCard(tripId: string) {
    const currentSite = siteRef.current
    const idx = currentSite.journeys.findIndex(t => t.id === tripId)
    if (idx === -1) return
    const source = currentSite.journeys[idx]
    const copyId = `${tripId}-copy-${Date.now().toString(36).slice(-3)}`
    const copy = { ...source, id: copyId, name: `${source.name} Copy` }
    const nextJourneys = [...currentSite.journeys]
    nextJourneys.splice(idx + 1, 0, copy)
    commitSite({ ...currentSite, journeys: nextJourneys }, `Duplicated ${source.name}`, 'Layout')
    setNotice(`Duplicated ${source.name}.`)
  }

  function deleteJourneyCard(tripId: string) {
    const currentSite = siteRef.current
    if (currentSite.journeys.length <= 1) return
    const target = currentSite.journeys.find(t => t.id === tripId)
    const nextJourneys = currentSite.journeys.filter(t => t.id !== tripId)
    commitSite({ ...currentSite, journeys: nextJourneys }, `Deleted ${target?.name ?? 'card'}`, 'Layout')
    setSelectedItems([])
    setNotice(`Deleted ${target?.name ?? 'card'}.`)
  }

  function addLog(level: LogLevel, source: string, message: string) {
    const id = nextLogId.current++
    setLogs(prev => [{ id, level, source, message, time: formatTime() }, ...prev].slice(0, 100))
  }

  const [editDirty, setEditDirty] = useState(false)

  function commitSite(nextSite: Site, label: string, source = 'Editor', logMessage?: string) {
    const nextVersions = [...versionsRef.current, { site: nextSite, label, time: formatTime() }]
    setVersions(nextVersions)
    setCurrent(nextVersions.length - 1)
    setWavePulse(p => p + 1)
    setNotice(label)
    if (editModeRef.current) setEditDirty(true)
    addLog('info', source, logMessage || `${label} (V${nextVersions.length}).`)
  }

  function updateElementStyle(id: string, patch: Partial<ElementStyle>, label: string) {
    const currentSite = siteRef.current
    const nextStyle = { ...(currentSite.styles[id] ?? {}), ...patch }
    commitSite(
      { ...currentSite, styles: { ...currentSite.styles, [id]: nextStyle } },
      `Styled ${label}`,
      'Style',
      `Updated style on ${label}.`,
    )
    if (selectedItemsRef.current.some(item => item.id === id)) {
      patchSelectedItem(id, prev => ({
        ...prev,
        color: patch.color ?? prev.color,
        backgroundColor: patch.backgroundColor ?? prev.backgroundColor,
      }))
    }
  }

  function updateElementText(id: string, text: string) {
    const currentSite = siteRef.current
    const nextOverrides = { ...currentSite.textOverrides }
    let nextTitle = currentSite.title
    let nextSubtitle = currentSite.subtitle
    if (id === 'hero-title') {
      nextTitle = text
      delete nextOverrides[id]
    } else if (id === 'hero-subtitle') {
      nextSubtitle = text
      delete nextOverrides[id]
    } else {
      nextOverrides[id] = text
    }
    const label = getElementLabel(id)
    commitSite(
      { ...currentSite, title: nextTitle, subtitle: nextSubtitle, textOverrides: nextOverrides },
      `Edited ${label}`,
      'Editor',
      `Updated text for ${label}.`,
    )
    if (selectedItemsRef.current.some(item => item.id === id)) {
      patchSelectedItem(id, prev => ({ ...prev, text }))
    }
  }

  function applyMediaFile(id: string, file: File) {
    const isVideo = file.type.startsWith('video/')
    const isImage = file.type.startsWith('image/')
    if (!isVideo && !isImage) {
      setNotice('Choose an image or video file.')
      addLog('warning', 'Media', `Unsupported file type: ${file.type || file.name}.`)
      return
    }
    const label = getElementLabel(id)
    const applySrc = (src: string) => {
      const currentSite = siteRef.current
      commitSite(
        {
          ...currentSite,
          mediaOverrides: {
            ...currentSite.mediaOverrides,
            [id]: { src, kind: isVideo ? 'video' : 'image' },
          },
        },
        `Updated ${label}`,
        'Media',
        `Replaced ${label} with ${file.name}.`,
      )
      if (selectedItemsRef.current.some(item => item.id === id)) {
        patchSelectedItem(id, prev => ({ ...prev, src, mediaKind: isVideo ? 'video' : 'image' }))
      }
    }
    if (isVideo) {
      applySrc(URL.createObjectURL(file))
    } else {
      const reader = new FileReader()
      reader.onload = () => applySrc(String(reader.result))
      reader.onerror = () => addLog('error', 'Media', `Could not read ${file.name}.`)
      reader.readAsDataURL(file)
    }
  }

  function clearSelection() {
    setSelectedSingle(null)
  }

  function previewElementStyle(id: string, patch: Partial<ElementStyle>) {
    iframeRef.current?.contentWindow?.postMessage({ type: 'os-preview-style', id, patch }, '*')
  }

  function previewElementAnimation(id: string, anim: ElementAnimation) {
    iframeRef.current?.contentWindow?.postMessage({ type: 'os-preview-anim', id, anim }, '*')
  }

  function replayElementAnimation(id: string) {
    iframeRef.current?.contentWindow?.postMessage({ type: 'os-replay-anim', id }, '*')
  }

  function previewElementText(id: string, text: string) {
    iframeRef.current?.contentWindow?.postMessage({ type: 'os-preview-text', id, text }, '*')
    if (selectedItemsRef.current.some(item => item.id === id)) {
      patchSelectedItem(id, prev => ({ ...prev, text }))
    }
  }

  function applyMediaUrl(id: string, rawUrl: string) {
    const trimmed = rawUrl.trim()
    if (!trimmed) return
    const isVideo = /\.(mp4|webm|ogg)(\?|$)/i.test(trimmed)
    const label = getElementLabel(id)
    const currentSite = siteRef.current
    commitSite(
      {
        ...currentSite,
        mediaOverrides: {
          ...currentSite.mediaOverrides,
          [id]: { src: trimmed, kind: isVideo ? 'video' : 'image' },
        },
      },
      `Updated ${label}`,
      'Media',
      `Set ${label} media URL.`,
    )
    if (selectedItemsRef.current.some(item => item.id === id)) {
      patchSelectedItem(id, prev => ({ ...prev, src: trimmed, mediaKind: isVideo ? 'video' : 'image' }))
    }
  }

  function resetElementOverrides(id: string) {
    const currentSite = siteRef.current
    const nextStyles = { ...currentSite.styles }
    const nextText = { ...currentSite.textOverrides }
    const nextMedia = { ...currentSite.mediaOverrides }
    delete nextStyles[id]
    delete nextText[id]
    delete nextMedia[id]
    const label = getElementLabel(id)
    commitSite(
      { ...currentSite, styles: nextStyles, textOverrides: nextText, mediaOverrides: nextMedia },
      `Reset ${label}`,
      'Style',
      `Cleared custom overrides for ${label}.`,
    )
  }

  function toggleAboutSection() {
    const currentSite = siteRef.current
    const show = !currentSite.about
    const nextSections: SectionId[] = show
      ? (currentSite.sections.includes('about') ? currentSite.sections : [...currentSite.sections, 'about'])
      : currentSite.sections.filter(id => id !== 'about')
    commitSite(
      { ...currentSite, about: show, sections: nextSections },
      show ? 'Added Our story section' : 'Removed Our story section',
      'Layout',
    )
    if (!show) {
      const remaining = selectedItemsRef.current.filter(item => !item.id.includes('about'))
      setSelectedItems(remaining)
      iframeRef.current?.contentWindow?.postMessage({ type: 'os-set-selected', ids: remaining.map(item => item.id) }, '*')
    }
  }

  function selectParentElement() {
    if (!selectedRef.current) return
    const parentId = getParentElementId(selectedRef.current.id)
    if (!parentId) return
    const isContainer =
      parentId === 'body' ||
      parentId === 'main' ||
      parentId === 'header' ||
      parentId === 'header-nav' ||
      parentId === 'hero-copy' ||
      parentId === 'journeys-head' ||
      parentId === 'footer' ||
      parentId === 'journeys-grid' ||
      parentId.startsWith('section-') ||
      /^card-[a-z0-9-]+$/.test(parentId)
    const parentTag =
      parentId === 'header-nav'
        ? 'nav'
        : parentId === 'hero-copy' || parentId === 'journeys-head' || parentId === 'journeys-grid'
          ? 'div'
          : parentId.startsWith('section-')
            ? 'section'
            : parentId.startsWith('card-')
              ? 'details'
              : parentId
    const parentEl: SelectedElement = {
      id: parentId,
      tag: parentTag,
      label: getElementLabel(parentId),
      kind: isContainer ? 'container' : 'text',
      text: '',
      color: siteRef.current.styles[parentId]?.color || '',
      backgroundColor: siteRef.current.styles[parentId]?.backgroundColor || '',
    }
    setSelectedSingle(parentEl)
  }

  function getSelectedMoveMeta() {
    if (!selected) return { canMoveUp: false, canMoveDown: false, kind: null as null | 'section' | 'card' | 'hero-row', index: -1 }
    if (selected.id.startsWith('section-')) {
      const secId = selected.id.replace('section-', '') as SectionId
      const active = site.sections.filter(id => id !== 'about' || site.about)
      const idx = active.indexOf(secId)
      return { canMoveUp: idx > 0, canMoveDown: idx !== -1 && idx < active.length - 1, kind: 'section' as const, index: idx }
    }
    const cardMatch = selected.id.match(/^card-([a-z0-9-]+)$/)
    if (cardMatch) {
      const idx = site.journeys.findIndex(t => t.id === cardMatch[1])
      return { canMoveUp: idx > 0, canMoveDown: idx !== -1 && idx < site.journeys.length - 1, kind: 'card' as const, index: idx }
    }
    const heroMatch = selected.id.match(/^hero-(kicker|title|subtitle|cta)$/)
    if (heroMatch) {
      const idx = site.heroOrder.indexOf(heroMatch[1] as HeroBlockId)
      return { canMoveUp: idx > 0, canMoveDown: idx !== -1 && idx < site.heroOrder.length - 1, kind: 'hero-row' as const, index: idx }
    }
    return { canMoveUp: false, canMoveDown: false, kind: null, index: -1 }
  }

  function moveSelectedElement(delta: -1 | 1) {
    const meta = getSelectedMoveMeta()
    if (!meta.kind || meta.index === -1) return
    const toIndex = meta.index + delta
    const currentSite = siteRef.current
    if (meta.kind === 'section') {
      const active = currentSite.sections.filter(id => id !== 'about' || currentSite.about)
      const next = reorderArray(active, meta.index, toIndex, delta > 0 ? 'after' : 'before')
      commitSite({ ...currentSite, sections: next }, `Moved section ${delta < 0 ? 'up' : 'down'}`, 'Layout')
    } else if (meta.kind === 'card') {
      const next = reorderArray(currentSite.journeys, meta.index, toIndex, delta > 0 ? 'after' : 'before')
      commitSite({ ...currentSite, journeys: next }, `Moved card ${delta < 0 ? 'earlier' : 'later'}`, 'Layout')
    } else if (meta.kind === 'hero-row') {
      const next = reorderArray(currentSite.heroOrder, meta.index, toIndex, delta > 0 ? 'after' : 'before')
      commitSite({ ...currentSite, heroOrder: next }, `Moved hero row ${delta < 0 ? 'up' : 'down'}`, 'Layout')
    }
  }

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return
      const data = event.data
      if (!data || typeof data !== 'object') return

      if (data.type === 'os-deselect') {
        setSelectedItems([])
        return
      }

      if (data.type === 'os-select' && typeof data.id === 'string') {
        const el: SelectedElement = {
          id: data.id,
          tag: String(data.tag || 'div'),
          label: getElementLabel(data.id),
          kind: data.kind === 'media' || data.kind === 'container' ? data.kind : 'text',
          text: String(data.text || ''),
          color: String(data.color || ''),
          backgroundColor: String(data.backgroundColor || ''),
          src: data.src ? String(data.src) : undefined,
          mediaKind: data.mediaKind === 'video' ? 'video' : data.mediaKind === 'image' ? 'image' : undefined,
        }
        if (data.shiftKey) {
          setSelectedItems(prev => {
            const exists = prev.some(item => item.id === el.id)
            if (exists) return data.keepFocus ? prev : prev.filter(item => item.id !== el.id)
            if (data.keepFocus && prev.length > 0) {
              return [el, ...prev]
            }
            return [...prev, el]
          })
        } else {
          setSelectedItems([el])
        }
        if (expanded) setExpanded(false)
        if (!data.keepFocus) {
          setMobilePanel('chat')
          requestAnimationFrame(() => input.current?.focus())
        }
        return
      }

      if (data.type === 'os-update-text' && typeof data.id === 'string' && typeof data.text === 'string') {
        updateElementText(data.id, data.text)
        return
      }

      if (data.type === 'os-reorder-sections') {
        const currentSite = siteRef.current
        const active = currentSite.sections.filter(id => id !== 'about' || currentSite.about)
        const fromIndex = active.indexOf(data.fromId as SectionId)
        const toIndex = active.indexOf(data.toId as SectionId)
        if (fromIndex !== -1 && toIndex !== -1 && fromIndex !== toIndex) {
          const next = reorderArray(active, fromIndex, toIndex, data.position === 'after' ? 'after' : 'before')
          commitSite(
            { ...currentSite, sections: next },
            `Reordered sections: ${next.map(id => sectionLabels[id]).join(', ')}`,
            'Layout',
          )
        }
        return
      }

      if (data.type === 'os-reorder-cards') {
        const currentSite = siteRef.current
        const fromIndex = Number(data.fromIndex)
        const toIndex = Number(data.toIndex)
        if (fromIndex !== toIndex) {
          const next = reorderArray(currentSite.journeys, fromIndex, toIndex, data.position === 'after' ? 'after' : 'before')
          commitSite(
            { ...currentSite, journeys: next },
            `Reordered cards: ${next.map(t => t.name).join(', ')}`,
            'Layout',
          )
        }
        return
      }

      if (data.type === 'os-reorder-hero-rows') {
        const currentSite = siteRef.current
        const fromIndex = currentSite.heroOrder.indexOf(data.fromId as HeroBlockId)
        const toIndex = currentSite.heroOrder.indexOf(data.toId as HeroBlockId)
        if (fromIndex !== -1 && toIndex !== -1 && fromIndex !== toIndex) {
          const next = reorderArray(currentSite.heroOrder, fromIndex, toIndex, data.position === 'after' ? 'after' : 'before')
          commitSite(
            { ...currentSite, heroOrder: next },
            `Reordered hero rows`,
            'Layout',
            `Reordered hero rows: ${next.join(', ')}.`,
          )
        }
      }
    }

    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [expanded])

  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      addLog('error', 'Runtime', event.message || 'An unexpected runtime error occurred.')
    }
    const onRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason instanceof Error ? event.reason.message : String(event.reason || 'Unhandled promise rejection.')
      addLog('error', 'Runtime', reason)
    }
    window.addEventListener('error', onError)
    window.addEventListener('unhandledrejection', onRejection)
    return () => {
      window.removeEventListener('error', onError)
      window.removeEventListener('unhandledrejection', onRejection)
    }
  }, [])

  useEffect(() => {
    return () => {
      runTimersRef.current.forEach(id => window.clearTimeout(id))
      if (runIntervalRef.current) window.clearInterval(runIntervalRef.current)
    }
  }, [])

  useEffect(() => {
    if ((messages.length || activeRun) && chat.current) {
      chat.current.scrollTop = chat.current.scrollHeight
    }
  }, [messages, activeRun, mobilePanel])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 3500)
    return () => window.clearTimeout(timer)
  }, [notice])

  const imageUrls = assets.map(file => new URL(`${import.meta.env.BASE_URL}${file}`, window.location.href).href)

  function toggleEditMode() {
    if (editMode) {
      setEditMode(false)
      setSelectedItems([])
      if (editDirty) {
        const versionNumber = current + 1
        const message = `Saved changes (V${versionNumber}).`
        setEditDirty(false)
        setWavePulse(p => p + 1)
        setNotice(message)
        addLog('info', 'Editor', message)
      }
      return
    }
    setEditDirty(false)
    setEditMode(true)
    setNotice('Edit mode on — click to select, Shift+click to add multiple, or drag to reorder.')
    addLog('info', 'Editor', 'Enabled canvas edit mode (drag, select & Shift+click).')
  }

  function handleGenerateLogoPair(request: LogoPairRequest) {
    setLogoStudioOpen(false)
    setSelectedItems([])
    setWavePulse(p => p + 1)
    setMessages(prev => [
      ...prev,
      {
        prompt: `Create 2 A/B logos for “${request.text}”`,
        reply: 'Here are 2 logo options to test — click Use A or Use B to apply one to your header and footer, or hit Next 2 for another pair.',
        logoTest: { request, batch: 0 },
        followUps: getFollowUpsForLogoTest(),
      },
    ])
    setMobilePanel('chat')
    addLog('info', 'Logo', `Generated A/B logo concepts for ${request.text}.`)
  }

  function handleChooseLogo(msgIndex: number, choice: 'A' | 'B', spec: CustomLogoSpec) {
    setMessages(prev =>
      prev.map((m, idx) =>
        idx === msgIndex && m.logoTest
          ? { ...m, logoTest: { ...m.logoTest, selected: choice } }
          : m,
      ),
    )
    const currentSite = siteRef.current
    commitSite(
      {
        ...currentSite,
        logo: spec,
        textOverrides: { ...currentSite.textOverrides, brand: spec.text, 'footer-brand': spec.text },
      },
      `Applied logo ${choice}: ${spec.name}`,
      'Logo',
      `Applied option ${choice} (${spec.name}) for ${spec.text}.`,
    )
    setMessages(prev => [
      ...prev,
      {
        prompt: `Use logo ${choice} (${spec.name})`,
        reply: `Applied ${spec.name} to your header and footer. You can still switch options above or roll back anytime in History.`,
        followUps: getFollowUpsForLogoChoice(spec.accent),
      },
    ])
  }

  function handleNextLogoPair(msgIndex: number) {
    setWavePulse(p => p + 1)
    setMessages(prev =>
      prev.map((m, idx) =>
        idx === msgIndex && m.logoTest
          ? { ...m, logoTest: { ...m.logoTest, batch: m.logoTest.batch + 1, selected: undefined } }
          : m,
      ),
    )
  }

  function handleUploadCustomLogo(file: File) {
    if (!file.type.startsWith('image/') && !/\.svg$/i.test(file.name)) {
      setNotice('Upload a PNG, JPG, WebP, or SVG logo file.')
      addLog('warning', 'Logo', `Unsupported logo file: ${file.name}.`)
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const src = String(reader.result)
      const currentSite = siteRef.current
      commitSite(
        {
          ...currentSite,
          logo: { kind: 'upload', src, fileName: file.name, text: currentSite.textOverrides.brand || 'NORTHLINE' },
        },
        `Uploaded logo (${file.name})`,
        'Logo',
        `Replaced brand logo with ${file.name}.`,
      )
      setLogoStudioOpen(false)
      setMessages(prev => [
        ...prev,
        {
          prompt: `Upload custom logo: ${file.name}`,
          reply: `Placed ${file.name} in both the header and footer.`,
          followUps: getFollowUpsForLogoUpload(),
        },
      ])
    }
    reader.onerror = () => addLog('error', 'Logo', `Could not read ${file.name}.`)
    reader.readAsDataURL(file)
  }

  function handleResetLogo() {
    const currentSite = siteRef.current
    commitSite({ ...currentSite, logo: null }, 'Reset brand logo', 'Logo', 'Restored default Northline mark.')
    setNotice('Restored default brand logo.')
  }

  function handleChooseAB(msgIndex: number, choice: 'A' | 'B') {
    const msg = messages[msgIndex]
    if (!msg?.abChoices || msg.abChoices.selected === choice) return
    const chosen = choice === 'A' ? msg.abChoices.a : msg.abChoices.b
    setMessages(prev =>
      prev.map((m, idx) =>
        idx === msgIndex && m.abChoices ? { ...m, abChoices: { ...m.abChoices, selected: choice } } : m,
      ),
    )
    commitSite(chosen.site, `Option ${choice}: ${chosen.title}`, 'A/B Test', `Switched to option ${choice} (${chosen.title}).`)
  }

  function handleFollowUp(option: FollowUpOption) {
    if (option.action === 'open-logo' || option.action === 'upload-logo') {
      setLogoStudioOpen(true)
      setSelectedItems([])
      setMobilePanel('chat')
      return
    }
    runPrompt(option.prompt)
  }

  function runPrompt(rawText: string) {
    const text = rawText.trim()
    if (!text || activeRun) return

    const snapshotItems = [...selectedItems]
    const snapshotSite = siteRef.current

    // Intercept natural logo requests when no non-brand element is focused
    const wantsLogo =
      /\b(custom logo|new logo|create logo|make.*logo|brand mark|wordmark|logo options|a\/b logo)\b/i.test(text) &&
      (snapshotItems.length === 0 || snapshotItems.every(item => item.id === 'brand' || item.id === 'footer-brand'))

    if (wantsLogo) {
      setPrompt('')
      handleGenerateLogoPair({
        text: snapshotSite.textOverrides.brand || 'NORTHLINE',
        font: snapshotSite.logo?.kind === 'custom' ? snapshotSite.logo.font : 'manrope',
        accent: snapshotSite.logo?.kind === 'custom' ? snapshotSite.logo.accent : snapshotSite.accent,
        textColor: snapshotSite.logo?.kind === 'custom' ? snapshotSite.logo.textColor : '#ffffff',
      })
      return
    }

    const targetSummary =
      snapshotItems.length === 1
        ? `<${snapshotItems[0].tag}> ${snapshotItems[0].label}`
        : snapshotItems.length > 1
          ? `${snapshotItems.length} items: ${snapshotItems.map(item => `<${item.tag}> ${item.label}`).join(', ')}`
          : undefined

    const stepLabels =
      snapshotItems.length > 0
        ? [
            `Inspect ${snapshotItems.length === 1 ? snapshotItems[0].label : `${snapshotItems.length} selected items`}`,
            'Apply Option A & draft Option B',
            'Check font contrast and spacing',
            'Save draft and prepare follow-ups',
          ]
        : [
            'Review current page layout',
            'Draft Option A & Option B variations',
            'Apply requested page updates',
            'Verify contrast and live preview',
          ]

    const thoughts =
      snapshotItems.length > 0
        ? [
            `Scoped request exclusively to ${targetSummary}.`,
            'Preparing Option A (requested) and Option B (complementary variation) for instant switching.',
            'Balancing readable font contrast automatically whenever background colors change.',
          ]
        : [
            `Interpreting request: “${text.slice(0, 80)}${text.length > 80 ? '…' : ''}”`,
            'Building 2 side-by-side variations so you can A/B compare right in chat.',
            'Keeping the Northline dark studio typography and layout rhythm consistent.',
          ]

    const startedAt = performance.now()
    setPrompt('')
    setLogoStudioOpen(false)
    setWavePulse(p => p + 1)
    setActiveRun({
      prompt: text,
      target: targetSummary,
      run: {
        phaseLabel: 'Thinking…',
        elapsedMs: 0,
        running: true,
        steps: stepLabels.map((label, idx) => ({ label, status: idx === 0 ? 'in_progress' : 'pending' })),
        thoughts,
      },
    })

    runTimersRef.current.forEach(id => window.clearTimeout(id))
    runTimersRef.current = []
    if (runIntervalRef.current) window.clearInterval(runIntervalRef.current)

    runIntervalRef.current = window.setInterval(() => {
      const elapsed = performance.now() - startedAt
      setActiveRun(prev => (prev ? { ...prev, run: { ...prev.run, elapsedMs: elapsed } } : prev))
    }, 100)

    const phaseLabels = ['Thinking…', 'Brainstorming…', 'Applying changes…', 'Finishing up…']
    const stepDelay = 340

    stepLabels.forEach((_, stepIdx) => {
      if (stepIdx === 0) return
      const timer = window.setTimeout(() => {
        setActiveRun(prev => {
          if (!prev) return prev
          return {
            ...prev,
            run: {
              ...prev.run,
              phaseLabel: phaseLabels[stepIdx] || 'Finishing up…',
              steps: prev.run.steps.map((s, idx) => ({
                ...s,
                status: idx < stepIdx ? 'done' : idx === stepIdx ? 'in_progress' : 'pending',
              })),
            },
          }
        })
      }, stepIdx * stepDelay)
      runTimersRef.current.push(timer)
    })

    const finishTimer = window.setTimeout(() => {
      if (runIntervalRef.current) {
        window.clearInterval(runIntervalRef.current)
        runIntervalRef.current = null
      }
      const durationMs = Math.max(400, Math.round(performance.now() - startedAt))

      let replyText = ''
      let abChoices:
        | {
            selected: 'A' | 'B'
            a: { title: string; summary: string; swatch?: string; site: Site }
            b: { title: string; summary: string; swatch?: string; site: Site }
          }
        | undefined

      if (snapshotItems.length > 0) {
        let nextSite = snapshotSite
        const changedLabels: string[] = []
        const replies: string[] = []
        for (const item of snapshotItems) {
          const result = reviseSelectedElement(nextSite, item, text)
          if (Object.keys(result.changes).length) {
            nextSite = { ...nextSite, ...result.changes }
            changedLabels.push(item.label)
          }
          replies.push(result.reply)
        }
        if (changedLabels.length) {
          const nextVersionNumber = versionsRef.current.length + 1
          const summaryLabel = changedLabels.length === 1 ? changedLabels[0] : `${changedLabels.length} elements`
          commitSite(nextSite, `Saved ${summaryLabel}`, 'Element', `Auto-saved ${targetSummary} (V${nextVersionNumber}).`)
          const optionB = buildElementABVariant(nextSite, snapshotItems, text)
          abChoices = {
            selected: 'A',
            a: {
              title: 'Requested update',
              summary: `Applied directly to ${summaryLabel}`,
              swatch: nextSite.styles[snapshotItems[0].id]?.backgroundColor || nextSite.styles[snapshotItems[0].id]?.color,
              site: nextSite,
            },
            b: optionB,
          }
          setEditMode(false)
          setEditDirty(false)
          setSelectedItems([])
          setNotice(`Auto-saved ${summaryLabel} (V${nextVersionNumber}).`)
        } else {
          addLog('warning', 'Element', replies[0] || 'Could not apply that change to the selected items.')
        }
        replyText =
          snapshotItems.length === 1
            ? replies[0]
            : changedLabels.length
              ? `Updated ${changedLabels.length} of ${snapshotItems.length} selected items: ${changedLabels.join(', ')}. Pick Option A or B below.`
              : replies[0]
      } else {
        const result = revisePage(snapshotSite, text)
        if (Object.keys(result.changes).length) {
          const nextSite: Site = { ...snapshotSite, ...result.changes }
          commitSite(nextSite, text, 'Editor')
          const optionB = buildPageABVariant(snapshotSite, nextSite, result.changes, text)
          abChoices = {
            selected: 'A',
            a: {
              title: 'Requested change',
              summary: result.reply.replace(/^I /, '').replace(/\. You can see.*$/, ''),
              swatch: result.changes.accent,
              site: nextSite,
            },
            b: optionB,
          }
        } else if (/too dark/i.test(result.reply)) {
          addLog('warning', 'Contrast', 'Accent color rejected because luminance is below the 0.42 threshold.')
        } else {
          addLog('warning', 'Editor', result.reply)
        }
        replyText = abChoices ? `${result.reply} Choose between Option A and Option B below.` : result.reply
      }

      const followUps = getFollowUpsForTurn(text, snapshotItems)
      setActiveRun(null)
      setMessages(prev => [
        ...prev,
        {
          prompt: text,
          reply: replyText,
          target: targetSummary,
          todo: { steps: stepLabels, thoughts, durationMs },
          abChoices,
          followUps,
        },
      ])
      input.current?.focus()
    }, stepLabels.length * stepDelay)

    runTimersRef.current.push(finishTimer)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    runPrompt(prompt)
  }

  function routeMediaFile(file: File) {
    const isVideo = file.type.startsWith('video/')
    const isImage = file.type.startsWith('image/')
    if (!isVideo && !isImage) {
      setNotice('Choose an image or video file.')
      addLog('warning', 'Media', `Unsupported file type: ${file.type || file.name}.`)
      return
    }
    if (selected && (selected.kind === 'media' || selected.id === 'section-hero')) {
      applyMediaFile(selected.id === 'section-hero' ? 'hero-img' : selected.id, file)
      setPendingAttachment(null)
    } else if (editMode) {
      applyMediaFile('hero-img', file)
      setPendingAttachment(null)
    } else {
      setPendingAttachment({ name: file.name, kind: isVideo ? 'video' : 'image', file })
      addLog('info', 'Attach', `Staged ${file.name}. Enable Edit to place it on an image or video.`)
      setNotice(`Ready to apply ${file.name} — enter Edit mode to place it.`)
    }
  }

  function handleAttachFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    routeMediaFile(file)
  }

  async function exportSite(targetSite: Site = site, versionIndex: number = current) {
    setExporting(true)
    try {
      const embedded = await Promise.all(imageUrls.map(async url => {
        const response = await fetch(url)
        if (!response.ok) throw new Error('Image unavailable')
        const image = await response.blob()
        return new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(String(reader.result))
          reader.onerror = reject
          reader.readAsDataURL(image)
        })
      }))
      const url = URL.createObjectURL(new Blob([documentFor(targetSite, embedded)], { type: 'text/html' }))
      const link = document.createElement('a')
      link.href = url
      link.download = `northline-v${versionIndex + 1}.html`
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      setVersions(prev => prev.map((v, idx) => (idx === versionIndex ? { ...v, published: true } : v)))
      setNotice(`Published V${versionIndex + 1} (${link.download}).`)
      addLog('info', 'Publish', `Published V${versionIndex + 1} as ${link.download}.`)
    } catch {
      setNotice('Could not publish the site. Try again.')
      addLog('error', 'Publish', `Could not publish V${versionIndex + 1} because an asset failed to load.`)
    } finally {
      setExporting(false)
    }
  }

  function rollbackToVersion(index: number) {
    const target = versions[index]
    if (!target) return
    setCurrent(index)
    setSelectedSingle(null)
    setRevision(r => r + 1)
    setWavePulse(p => p + 1)
    setNotice(`Rolled back to V${index + 1}.`)
    addLog('info', 'History', `Rolled back preview to V${index + 1} · ${target.label}`)
  }

  const errorCount = logs.filter(entry => entry.level === 'error').length
  const warningCount = logs.filter(entry => entry.level === 'warning').length
  const infoCount = logs.filter(entry => entry.level === 'info').length
  const visibleLogs = logFilter === 'all' ? logs : logs.filter(entry => entry.level === logFilter)

  function toggleLogFilter(filter: LogFilter) {
    if (drawerOpen && logFilter === filter) {
      setDrawerOpen(false)
    } else {
      setLogFilter(filter)
      setDrawerOpen(true)
    }
  }

  const moveMeta = getSelectedMoveMeta()
  const parentId = selected ? getParentElementId(selected.id) : null
  const parentLabel = parentId ? getElementLabel(parentId) : null
  const hasSelectedOverrides = selected
    ? Boolean(site.styles[selected.id] || site.textOverrides[selected.id] || site.mediaOverrides[selected.id])
    : false

  return <div className="flex h-dvh min-h-[430px] flex-col overflow-hidden bg-shell text-sm text-ink">
    <header className="flex min-h-[66px] shrink-0 items-center justify-between gap-2 border-b border-line px-3 sm:gap-4 sm:px-5">
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <div className="flex shrink-0 items-center gap-2">
          <svg aria-hidden="true" viewBox="0 0 36 36" className="size-8 shrink-0 sm:size-9 border-[0px] border-[rgba(0,_0,_0,_0)] border-none" fill="none">
            <rect width="36" height="36" rx="10" fill="rgb(255 255 255 / 0.05)" stroke="none" className="border-none" />
            <path
              d="M24.7 10.9a9.8 9.8 0 0 0-15.5 11.4l6.2-6.5H20m-8.7 9.3a9.8 9.8 0 0 0 15.5-11.4l-6.2 6.5H16"
              stroke="var(--color-white)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="font-kodchasan text-[15px] leading-none font-bold tracking-[-0.04em] text-white">OurStudio</span>
        </div>
        <span className="text-lg text-muted" aria-hidden="true">/</span>
        <div ref={projectsRef} className="relative min-w-0">
          <button
            type="button"
            className="flex min-h-11 min-w-0 items-center gap-1.5 rounded-md text-left font-medium text-white hover:text-accent"
            onClick={() => setProjectsOpen(open => !open)}
            aria-expanded={projectsOpen}
            aria-haspopup="menu"
            aria-label={`${activeProject.name} project switcher`}
          >
            <span className="truncate text-[12px]">{activeProject.name}</span>
            <Icon name="chevron" size={15} />
          </button>
          {projectsOpen && (
            <div
              role="menu"
              aria-label="Projects"
              className="absolute top-full left-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-line bg-panel p-2 shadow-2xl"
            >
              <div className="mb-1.5 flex items-center justify-between px-1.5">
                <span className="text-[10px] font-semibold tracking-wider text-muted/75 uppercase">Projects</span>
                <span className="text-[10px] text-muted/60 tabular-nums">{projects.length} saved</span>
              </div>
              <div className="max-h-52 space-y-1 overflow-y-auto">
                {projects.map(proj => {
                  const isCurrent = proj.id === activeProjectId
                  return (
                    <div
                      key={proj.id}
                      className={`flex items-center gap-1 rounded-lg px-2 py-1.5 transition-colors ${
                        isCurrent ? 'bg-white/[0.1] text-white' : 'text-muted hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => switchProject(proj.id)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="truncate text-[12px] font-medium">{proj.name}</div>
                        <div className="text-[10px] text-muted/65 tabular-nums">
                          V{proj.current + 1} · {proj.versions.length} {proj.versions.length === 1 ? 'version' : 'versions'}
                        </div>
                      </button>
                      {projects.length > 1 && (
                        <button
                          type="button"
                          onClick={() => deleteProject(proj.id)}
                          title={`Delete ${proj.name}`}
                          aria-label={`Delete ${proj.name}`}
                          className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted/60 hover:bg-red-500/15 hover:text-red-300"
                        >
                          <Icon name="trash" size={12} />
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
              <form
                onSubmit={e => {
                  e.preventDefault()
                  createProject()
                }}
                className="mt-2 flex items-center gap-1.5 border-t border-line pt-2"
              >
                <input
                  type="text"
                  value={newProjectName}
                  onChange={e => setNewProjectName(e.target.value)}
                  placeholder="New project name…"
                  aria-label="New project name"
                  className="h-7 min-w-0 flex-1 rounded-md bg-white/[0.05] px-2 text-[11px] text-white outline-none placeholder:text-muted/50 focus-visible:ring-1 focus-visible:ring-white/30"
                />
                <button
                  type="submit"
                  className="h-7 shrink-0 rounded-md bg-white px-2.5 text-[11px] font-semibold text-black hover:bg-white/90"
                >
                  New
                </button>
              </form>
              <button
                type="button"
                onClick={() => {
                  setProjectsOpen(false)
                  setHistoryOpen(true)
                }}
                className="mt-1.5 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[11px] text-muted transition-colors hover:bg-raised hover:text-white"
              >
                <Icon name="history" size={13} />
                <span>Open history changelog</span>
              </button>
            </div>
          )}
        </div>
        <span className="hidden items-center gap-1.5 rounded-full border border-line bg-panel px-2.5 py-1 text-[10px] leading-4 text-muted sm:inline-flex"><span className="size-1.5 rounded-full bg-white" /> Draft</span>
      </div>
      <div className="flex shrink-0 items-center gap-2.5 rounded-lg">
        <div ref={accountRef} className="relative">
          <button
            type="button"
            onClick={() => setAccountOpen(open => !open)}
            aria-expanded={accountOpen}
            aria-haspopup="menu"
            aria-label="Account menu"
            title="Account"
            className="inline-flex size-9 items-center justify-center rounded-full border border-line bg-white/10 text-xs font-bold text-white transition-colors hover:border-muted hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            N
          </button>
          {accountOpen && (
            <div
              role="menu"
              aria-label="Account menu"
              className="absolute top-full right-0 z-50 mt-2 w-56 overflow-hidden rounded-xl border border-line bg-panel p-1.5 shadow-2xl"
            >
              <div className="flex items-center gap-2.5 px-2.5 py-2">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/10 text-xs font-bold text-white">N</span>
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-white">Nathan</div>
                  <div className="truncate text-[11px] text-muted">nathan@ourstudio.co</div>
                </div>
              </div>
              <div className="my-1 h-px bg-line" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setAccountOpen(false)
                  setHistoryOpen(true)
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs text-ink transition-colors hover:bg-raised hover:text-white"
              >
                <Icon name="history" size={14} />
                <span>History changelog</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setAccountOpen(false)
                  void exportSite()
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs text-ink transition-colors hover:bg-raised hover:text-white"
              >
                <Icon name="globe" size={14} />
                <span>Publish V{current + 1}</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setAccountOpen(false)
                  setNotice('Account settings saved locally.')
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs text-ink transition-colors hover:bg-raised hover:text-white"
              >
                <Icon name="settings" size={14} />
                <span>Account settings</span>
              </button>
              <div className="my-1 h-px bg-line" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setAccountOpen(false)
                  setNotice('Signed in as nathan@ourstudio.co (local session).')
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs text-muted transition-colors hover:bg-raised hover:text-white"
              >
                <Icon name="logout" size={14} />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
        <button type="button" onClick={() => void exportSite()} disabled={exporting} title="Download HTML to publish on your own host" aria-label="Publish: download HTML for hosting" className="inline-flex min-h-11 items-center gap-2 rounded-lg border-0 bg-white/5 px-3 text-[14px] font-bold text-muted transition-colors hover:bg-white/10 hover:text-white disabled:opacity-70 sm:px-4"><Icon name="globe" size={16} />{exporting ? 'Preparing…' : 'Publish'}</button>
      </div>
    </header>

    <div className="flex shrink-0 gap-1 border-b border-line px-3 py-1 md:hidden" aria-label="Workspace panels">
      {(['chat', 'preview'] as const).map(panel => <button type="button" key={panel} onClick={() => { setMobilePanel(panel); setExpanded(false) }} aria-pressed={mobilePanel === panel} className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg font-medium ${mobilePanel === panel ? 'bg-raised text-white' : 'text-muted'}`}><Icon name={panel === 'chat' ? 'sparkle' : 'monitor'} size={16} />{panel === 'chat' ? 'Studio chat' : 'Preview'}</button>)}
    </div>

    <main className={`grid min-h-0 flex-1 grid-cols-1 ${expanded ? '' : 'md:grid-cols-[minmax(300px,28fr)_minmax(0,72fr)]'}`}>
      <aside aria-label="Studio chat" className={`${expanded ? 'hidden' : mobilePanel === 'chat' ? 'flex' : 'hidden md:flex'} min-h-0 min-w-0 flex-col bg-panel md:border-r md:border-line`}>
        <div ref={chat} className="min-h-0 flex-1 overflow-y-auto p-[15px] text-[12px]">
          <div className="ml-7 mb-5 rounded-xl border border-line bg-raised p-3.5 leading-relaxed text-ink">Build a website for Northline, a small-group adventure travel company. Make it bold, cinematic, and easy to explore.</div>
          <div role="log" aria-label="Conversation" className="space-y-5">
            <Assistant>
              <p className="leading-relaxed text-muted">I built a first draft for Northline with an immersive hero, featured journeys, and a layout that adapts to any screen.</p>
              <button type="button" onClick={() => { setMobilePanel('preview'); setNotice('Viewing the current Northline draft.') }} className="mt-3.5 flex w-full items-center gap-3 rounded-xl border border-line bg-shell p-3 text-left hover:bg-raised">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-raised text-white"><Icon name="layers" size={17} /></span>
                <span className="min-w-0 flex-1"><span className="block font-semibold text-white">Website draft</span><span className="block text-[11px] text-muted">Ready to preview</span></span>
                <span className="text-white"><Icon name="check" size={17} /></span>
              </button>
              <p className="mt-3.5 leading-relaxed text-muted">Toggle Edit to click any element, swap media, drag sections/cards/rows, or scope chat edits directly to a selected element.</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {INITIAL_FOLLOW_UPS.map(opt => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => handleFollowUp(opt)}
                    className="inline-flex items-center gap-1 rounded-full bg-white/[0.05] px-2.5 py-1 text-[11px] font-medium text-muted transition-colors hover:bg-white/[0.11] hover:text-white"
                  >
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </Assistant>
            {messages.map((message, i) => <div key={i} className="space-y-4">
              <div className="ml-7 space-y-1">
                {message.target && (
                  <div className="inline-flex items-center gap-1 rounded-md border border-line bg-shell px-2 py-0.5 text-[10px] font-medium text-muted">
                    <span>{message.target}</span>
                  </div>
                )}
                <p className="rounded-xl rounded-tr-sm border border-line bg-raised p-3.5 wrap-break-word">{message.prompt}</p>
              </div>
              {message.todo && (
                <ThinkingTodo
                  run={{
                    phaseLabel: 'Done',
                    elapsedMs: message.todo.durationMs,
                    running: false,
                    steps: message.todo.steps.map(label => ({ label, status: 'done' as const })),
                    thoughts: message.todo.thoughts,
                  }}
                />
              )}
              <Assistant>
                <p className="leading-relaxed text-muted">{message.reply}</p>
                {message.logoTest && (
                  <LogoABCard
                    request={message.logoTest.request}
                    batch={message.logoTest.batch}
                    selected={message.logoTest.selected}
                    onChoose={(choice, spec) => handleChooseLogo(i, choice, spec)}
                    onNextPair={() => handleNextLogoPair(i)}
                    onPreview={spec =>
                      setHoverPreviewSite(
                        spec
                          ? {
                              ...siteRef.current,
                              logo: spec,
                              textOverrides: {
                                ...siteRef.current.textOverrides,
                                brand: spec.text,
                                'footer-brand': spec.text,
                              },
                            }
                          : null,
                      )
                    }
                    onExportStatus={msg => {
                      setNotice(msg)
                      addLog('info', 'Logo', msg)
                    }}
                  />
                )}
                {message.abChoices && (
                  <ChangeABCard
                    selected={message.abChoices.selected}
                    a={message.abChoices.a}
                    b={message.abChoices.b}
                    onSelect={choice => handleChooseAB(i, choice)}
                    onPreview={choice => {
                      if (!choice || !message.abChoices) return setHoverPreviewSite(null)
                      setHoverPreviewSite(choice === 'A' ? message.abChoices.a.site : message.abChoices.b.site)
                    }}
                  />
                )}
                {message.followUps && message.followUps.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {message.followUps.map(opt => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => handleFollowUp(opt)}
                        className="inline-flex items-center gap-1 rounded-full bg-white/[0.05] px-2.5 py-1 text-[11px] font-medium text-muted transition-colors hover:bg-white/[0.11] hover:text-white"
                      >
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </Assistant>
            </div>)}
            {activeRun && (
              <div className="space-y-4">
                <div className="ml-7 space-y-1">
                  {activeRun.target && (
                    <div className="inline-flex items-center gap-1 rounded-md border border-line bg-shell px-2 py-0.5 text-[10px] font-medium text-muted">
                      <span>{activeRun.target}</span>
                    </div>
                  )}
                  <p className="rounded-xl rounded-tr-sm border border-line bg-raised p-3.5 wrap-break-word">{activeRun.prompt}</p>
                </div>
                <ThinkingTodo run={activeRun.run} />
              </div>
            )}
          </div>
        </div>
        <div className="shrink-0 border-t border-white/[0.06] bg-panel px-3 pt-2 pb-3 sm:px-4">
          {logoStudioOpen && !selected && (
            <LogoStudioPanel
              currentLogo={site.logo}
              defaultText={site.textOverrides.brand || 'NORTHLINE'}
              defaultAccent={site.accent}
              onGeneratePair={handleGenerateLogoPair}
              onUploadLogo={handleUploadCustomLogo}
              onResetLogo={handleResetLogo}
              onExportStatus={msg => {
                setNotice(msg)
                addLog('info', 'Logo', msg)
              }}
              onClose={() => setLogoStudioOpen(false)}
            />
          )}
          {selected && (
            <EditInspector
              selected={selected}
              site={site}
              imageUrls={imageUrls}
              parentLabel={parentLabel}
              hasOverrides={hasSelectedOverrides}
              canMoveUp={moveMeta.canMoveUp}
              canMoveDown={moveMeta.canMoveDown}
              onSelectParent={selectParentElement}
              onMove={moveSelectedElement}
              onClearSelection={clearSelection}
              onResetElement={() => resetElementOverrides(selected.id)}
              onPreviewStyle={previewElementStyle}
              onCommitStyle={updateElementStyle}
              onPreviewAnimation={previewElementAnimation}
              onReplayAnimation={replayElementAnimation}
              onPreviewText={previewElementText}
              onCommitText={updateElementText}
              onMediaFile={applyMediaFile}
              onMediaUrl={applyMediaUrl}
              onToggleAbout={toggleAboutSection}
              onAddCard={addJourneyCard}
              onDuplicateCard={duplicateJourneyCard}
              onDeleteCard={deleteJourneyCard}
            />
          )}
          {!prompt.trim() && (() => {
            type SuggestionChip = { icon: keyof typeof icons; label: string; prompt: string }
            let activeSuggestions: SuggestionChip[]

            if (!selected) {
              activeSuggestions = [
                ...suggestions.map(suggestion => ({
                  ...suggestion,
                  label: suggestion.icon === 'palette' ? 'Colors' : suggestion.icon === 'plus' ? 'Add section' : suggestion.label,
                })),
                { icon: 'text', label: 'New headline', prompt: 'Set headline to “Find your wild.”' },
                { icon: 'text', label: 'New subtitle', prompt: 'Set subtitle to “Small groups, local guides, and wild places worth the journey.”' },
                { icon: 'layers', label: 'Compact hero', prompt: 'Make the hero more compact.' },
                { icon: 'expand', label: 'Taller hero', prompt: 'Make a taller hero.' },
              ]
            } else if (selectedItems.length > 1) {
              activeSuggestions = [
                { icon: 'expand', label: 'Larger', prompt: 'Make it bigger' },
                { icon: 'collapse', label: 'Smaller', prompt: 'Make it smaller' },
                { icon: 'text', label: 'Center all', prompt: 'Align center' },
                { icon: 'palette', label: 'Lime text', prompt: 'Set text color to #e6f66a' },
                { icon: 'palette', label: 'Dark bg', prompt: 'Set background to #141414' },
                { icon: 'layers', label: 'More padding', prompt: 'Add more padding' },
                { icon: 'expand', label: 'Rounded', prompt: 'Make it rounded' },
              ]
            } else if (selected.id === 'journeys-grid') {
              const currentCols = site.styles['journeys-grid']?.gridColumns || '3'
              activeSuggestions = [
                ...(currentCols !== '2' ? [{ icon: 'layers' as const, label: '2 columns', prompt: 'Switch to 2 columns' }] : []),
                ...(currentCols !== '3' ? [{ icon: 'layers' as const, label: '3 columns', prompt: 'Switch to 3 columns' }] : []),
                ...(currentCols !== '1' ? [{ icon: 'layers' as const, label: 'Stacked rows', prompt: 'Switch to stacked rows' }] : []),
                { icon: 'expand', label: 'More padding', prompt: 'Add more padding' },
                { icon: 'collapse', label: 'Tighter', prompt: 'Use less padding' },
                { icon: 'palette', label: 'Dark surface', prompt: 'Set background to #141414' },
              ]
            } else if (selected.kind === 'media') {
              activeSuggestions = [
                { icon: 'expand', label: 'Rounded', prompt: 'Make it rounded' },
                { icon: 'layers', label: 'Add frame', prompt: 'Add more padding' },
                { icon: 'palette', label: 'Dark frame', prompt: 'Set background to #141414' },
                { icon: 'palette', label: 'Lime frame', prompt: 'Set background to #e6f66a' },
              ]
            } else if (selected.id.includes('cta')) {
              activeSuggestions = [
                { icon: 'expand', label: 'Pill shape', prompt: 'Make it a pill' },
                { icon: 'palette', label: 'Lime fill', prompt: 'Set background to #e6f66a' },
                { icon: 'palette', label: 'Lavender fill', prompt: 'Set background to #dbc5ff' },
                { icon: 'palette', label: 'Dark text', prompt: 'Set text color to #09090b' },
                { icon: 'layers', label: 'Roomier', prompt: 'Add more padding' },
                { icon: 'text', label: 'New label', prompt: 'Change text to “Book a trip”' },
              ]
            } else if (selected.id === 'hero-title') {
              const currentAlign = site.styles[selected.id]?.textAlign
              activeSuggestions = [
                { icon: 'expand', label: 'Larger', prompt: 'Make it bigger' },
                { icon: 'collapse', label: 'Smaller', prompt: 'Make it smaller' },
                ...(currentAlign !== 'center' ? [{ icon: 'text' as const, label: 'Center', prompt: 'Align center' }] : [{ icon: 'text' as const, label: 'Align left', prompt: 'Align left' }]),
                { icon: 'palette', label: 'Lavender text', prompt: 'Set text color to #dbc5ff' },
                { icon: 'palette', label: 'Lime text', prompt: 'Set text color to #e6f66a' },
                { icon: 'text', label: 'Rewrite', prompt: 'Change text to “Find your wild.”' },
              ]
            } else if (selected.id === 'hero-subtitle') {
              const currentAlign = site.styles[selected.id]?.textAlign
              activeSuggestions = [
                { icon: 'expand', label: 'Larger', prompt: 'Make it bigger' },
                { icon: 'collapse', label: 'Smaller', prompt: 'Make it smaller' },
                ...(currentAlign !== 'center' ? [{ icon: 'text' as const, label: 'Center', prompt: 'Align center' }] : [{ icon: 'text' as const, label: 'Align left', prompt: 'Align left' }]),
                { icon: 'palette', label: 'Brighter text', prompt: 'Set text color to #f5f5f5' },
                { icon: 'text', label: 'Shorten copy', prompt: 'Change text to “Small groups, local guides, and wild places worth the journey.”' },
              ]
            } else if (selected.kind === 'text') {
              const currentAlign = site.styles[selected.id]?.textAlign
              activeSuggestions = [
                { icon: 'expand', label: 'Larger', prompt: 'Make it bigger' },
                { icon: 'collapse', label: 'Smaller', prompt: 'Make it smaller' },
                ...(currentAlign !== 'center' ? [{ icon: 'text' as const, label: 'Center', prompt: 'Align center' }] : [{ icon: 'text' as const, label: 'Align left', prompt: 'Align left' }]),
                { icon: 'palette', label: 'Lime text', prompt: 'Set text color to #e6f66a' },
                { icon: 'palette', label: 'White text', prompt: 'Set text color to #f5f5f5' },
                { icon: 'layers', label: 'More padding', prompt: 'Add more padding' },
                { icon: 'text', label: 'Edit text', prompt: `Change text to “${selected.text.slice(0, 36) || 'Updated copy'}”` },
              ]
            } else {
              const currentAlign = site.styles[selected.id]?.textAlign
              activeSuggestions = [
                { icon: 'expand', label: 'Spacious', prompt: 'Add more padding' },
                { icon: 'collapse', label: 'Tighter', prompt: 'Use less padding' },
                { icon: 'layers', label: 'Rounded', prompt: 'Make it rounded' },
                ...(currentAlign !== 'center' ? [{ icon: 'text' as const, label: 'Center', prompt: 'Align center' }] : [{ icon: 'text' as const, label: 'Align left', prompt: 'Align left' }]),
                { icon: 'palette', label: 'Dark bg', prompt: 'Set background to #141414' },
                { icon: 'palette', label: 'Forest bg', prompt: 'Set background to #151a16' },
              ]
            }

            return (
              <div className="relative mb-2 min-w-0">
                <div
                  key={selected?.id ?? 'page'}
                  role="group"
                  aria-label={selected ? `Suggestions for ${selected.label}` : 'Prompt suggestions'}
                  ref={row => {
                    if (!row) return
                    const sync = () => { row.dataset.overflow = String(row.scrollWidth - row.clientWidth - row.scrollLeft > 1) }
                    const observer = new ResizeObserver(sync)
                    observer.observe(row)
                    if (row.firstElementChild) observer.observe(row.firstElementChild)
                    row.addEventListener('scroll', sync, { passive: true })
                    sync()
                    return () => {
                      observer.disconnect()
                      row.removeEventListener('scroll', sync)
                    }
                  }}
                  className="peer overflow-x-auto overscroll-x-contain scroll-pr-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  <div
                    ref={strip => {
                      const scroller = strip?.parentElement
                      if (!strip || !scroller) return
                      const sync = () => { strip.dataset.overflowLeft = String(scroller.scrollLeft > 1) }
                      scroller.addEventListener('scroll', sync, { passive: true })
                      sync()
                      return () => scroller.removeEventListener('scroll', sync)
                    }}
                    className="group/pills flex w-max flex-nowrap items-center gap-1.5"
                  >
                    <span aria-hidden="true" className="pointer-events-none sticky left-0 z-10 -mr-1.5 w-0 shrink-0 self-stretch opacity-0 transition-opacity duration-150 before:absolute before:inset-y-0 before:left-0 before:w-7 before:bg-linear-to-r before:from-panel before:to-transparent group-data-[overflow-left=true]/pills:opacity-100" />
                    <button
                      type="button"
                      aria-pressed={logoStudioOpen}
                      onClick={() => {
                        setSelectedItems([])
                        setLogoStudioOpen(open => !open)
                      }}
                      className={`inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[11px] font-medium transition-colors duration-150 active:scale-[0.98] ${
                        logoStudioOpen
                          ? 'bg-white text-black'
                          : 'bg-white/[0.07] text-white hover:bg-white/[0.13]'
                      }`}
                    >
                      <Icon name="sparkle" size={13} />
                      Logo
                    </button>
                    {activeSuggestions.map(suggestion => (
                      <button
                        type="button"
                        key={`${selected?.id ?? 'page'}-${suggestion.label}`}
                        onClick={() => {
                          setPrompt(suggestion.prompt)
                          input.current?.focus()
                        }}
                        className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-white/[0.05] px-3 text-[11px] font-medium text-muted transition-colors duration-150 hover:bg-white/[0.1] hover:text-white active:scale-[0.98]"
                      >
                        <Icon name={suggestion.icon} size={13} />
                        {suggestion.label}
                      </button>
                    ))}
                  </div>
                </div>
                <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-linear-to-l from-panel to-transparent opacity-0 transition-opacity duration-150 peer-data-[overflow=true]:opacity-100" />
              </div>
            )
          })()}
          <form
            onSubmit={submit}
            onDragEnter={event => {
              if (!event.dataTransfer.types.includes('Files')) return
              event.preventDefault()
              dragDepthRef.current += 1
              setComposerDragActive(true)
            }}
            onDragOver={event => {
              if (!event.dataTransfer.types.includes('Files')) return
              event.preventDefault()
              event.dataTransfer.dropEffect = 'copy'
            }}
            onDragLeave={() => {
              dragDepthRef.current = Math.max(0, dragDepthRef.current - 1)
              if (dragDepthRef.current === 0) setComposerDragActive(false)
            }}
            onDrop={event => {
              dragDepthRef.current = 0
              setComposerDragActive(false)
              if (!event.dataTransfer.files.length) return
              event.preventDefault()
              routeMediaFile(event.dataTransfer.files[0])
            }}
            className={`relative flex min-w-0 flex-col overflow-hidden rounded-2xl transition-colors duration-150 ${
              composerDragActive
                ? 'bg-white/[0.09] ring-1 ring-white/35'
                : 'bg-white/[0.04] focus-within:bg-white/[0.06] focus-within:ring-1 focus-within:ring-white/25'
            }`}
          >
            {composerDragActive && (
              <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center rounded-2xl bg-panel/85 text-[12px] font-medium text-white backdrop-blur-[2px]">
                Drop image or video to {selected?.kind === 'media' ? `replace ${selected.label}` : editMode ? 'update hero cover' : 'attach'}
              </div>
            )}
            {(selectedItems.length > 0 || pendingAttachment) && (
              <div className="flex flex-wrap items-center gap-1.5 border-b border-white/[0.06] px-2.5 py-2">
                {selectedItems.map(item => {
                  const isActive = item.id === selected?.id
                  return (
                    <span
                      key={item.id}
                      className={`inline-flex max-w-full items-center gap-1 rounded-lg py-1 pr-1 pl-2 text-[11px] font-medium transition-colors duration-150 ${
                        isActive ? 'bg-white/[0.12] text-white' : 'bg-white/[0.06] text-white/80 hover:bg-white/[0.09]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => focusSelectedItem(item.id)}
                        title={`Inspect ${item.label}`}
                        className="inline-flex min-w-0 items-center gap-1.5 text-left"
                      >
                        <span className="shrink-0 font-mono text-[10px] text-white/60">&lt;{item.tag}&gt;</span>
                        <span className="truncate">{item.label}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSelectedItem(item.id)}
                        aria-label={`Remove ${item.label} scope`}
                        title={`Remove ${item.label}`}
                        className="inline-flex size-5 shrink-0 items-center justify-center rounded-md text-white/60 transition-colors duration-150 hover:bg-white/[0.14] hover:text-white"
                      >
                        <svg aria-hidden="true" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="m6 6 12 12M18 6 6 18" />
                        </svg>
                      </button>
                    </span>
                  )
                })}
                {selectedItems.length > 1 && (
                  <button
                    type="button"
                    onClick={clearSelection}
                    title="Clear all selected elements (Esc)"
                    className="ml-auto shrink-0 whitespace-nowrap rounded-md px-1.5 py-0.5 text-[10px] font-medium text-muted/70 transition-colors duration-150 hover:bg-white/[0.08] hover:text-white"
                  >
                    Clear
                  </button>
                )}
                {pendingAttachment && (
                  <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-white/[0.06] py-1 pr-1 pl-2 text-[11px] text-ink">
                    <span className="truncate">{pendingAttachment.name}</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (selected && (selected.kind === 'media' || selected.id === 'section-hero')) {
                          applyMediaFile(selected.id === 'section-hero' ? 'hero-img' : selected.id, pendingAttachment.file)
                          setPendingAttachment(null)
                          return
                        }
                        if (editMode) {
                          applyMediaFile('hero-img', pendingAttachment.file)
                          setPendingAttachment(null)
                          return
                        }
                        setEditMode(true)
                        setEditDirty(false)
                        setNotice(`Edit mode on — click Apply to hero or pick an image to place ${pendingAttachment.name}.`)
                      }}
                      className="shrink-0 whitespace-nowrap rounded-md bg-white/[0.1] px-1.5 py-0.5 text-[10px] font-medium text-white transition-colors duration-150 hover:bg-white/[0.18]"
                    >
                      {selected && (selected.kind === 'media' || selected.id === 'section-hero')
                        ? `Use on ${selected.label}`
                        : editMode
                          ? 'Apply to hero'
                          : 'Apply in Edit'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingAttachment(null)}
                      aria-label={`Remove ${pendingAttachment.name}`}
                      title="Remove attachment"
                      className="inline-flex size-5 shrink-0 items-center justify-center rounded-md text-muted/70 transition-colors duration-150 hover:bg-white/[0.12] hover:text-white"
                    >
                      <svg aria-hidden="true" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="m6 6 12 12M18 6 6 18" />
                      </svg>
                    </button>
                  </span>
                )}
              </div>
            )}
            <div className="flex min-w-0 items-end gap-1 p-1.5">
              <label
                className="relative grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl text-muted/80 transition-colors duration-150 hover:bg-white/[0.08] hover:text-white focus-within:ring-2 focus-within:ring-white/40"
                title={selected?.kind === 'media' ? `Replace ${selected.label}` : 'Attach image or video'}
              >
                <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.65} strokeLinecap="round" strokeLinejoin="round"><path d="m21.4 11.6-8.9 8.9a5 5 0 0 1-7.1-7.1l9.9-9.9a3.3 3.3 0 0 1 4.7 4.7l-9.9 9.9a1.7 1.7 0 0 1-2.4-2.4l8.9-8.9" /></svg>
                <input type="file" accept="image/*,video/*" onChange={handleAttachFile} aria-label="Attach image or video" title="Attach image or video" className="absolute inset-0 size-full cursor-pointer opacity-0 file:cursor-pointer" />
              </label>
              <textarea
                ref={input}
                aria-label={
                  selectedItems.length > 1
                    ? `Describe a change to ${selectedItems.length} selected items`
                    : selected
                      ? `Describe a change to ${selected.label}`
                      : 'Describe a website change'
                }
                placeholder={
                  selectedItems.length > 1
                    ? `Change ${selectedItems.length} selected items…`
                    : selected
                      ? selected.kind === 'media'
                        ? `Replace or restyle ${selected.label}…`
                        : selected.kind === 'container'
                          ? `Restyle ${selected.label} colors, spacing, or layout…`
                          : `Change only ${selected.label} text, color, or spacing…`
                      : 'Describe a change to your page…'
                }
                value={prompt}
                maxLength={1000}
                onFocus={() => setComposerFocused(true)}
                onBlur={() => setComposerFocused(false)}
                onChange={event => setPrompt(event.target.value)}
                onKeyDown={event => {
                  if (event.key === 'Escape' && selected) {
                    event.preventDefault()
                    clearSelection()
                    return
                  }
                  if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault()
                    event.currentTarget.form?.requestSubmit()
                  }
                }}
                rows={1}
                className="field-sizing-content max-h-32 min-h-10 min-w-0 flex-1 resize-none bg-transparent px-1 py-2.5 text-[13px] leading-5 text-white placeholder:text-muted/50 focus-visible:outline-none"
              />
              <button
                type="submit"
                aria-label="Send prompt"
                title="Send prompt (Enter)"
                disabled={!prompt.trim() || Boolean(activeRun)}
                className="group grid size-10 shrink-0 place-items-center rounded-xl transition-transform duration-150 enabled:active:scale-95"
              >
                <span className="grid size-8 place-items-center rounded-lg bg-white text-black transition-colors duration-150 group-enabled:group-hover:bg-white/85 group-disabled:bg-white/[0.06] group-disabled:text-muted/40">
                  <Icon name="up" size={16} />
                </span>
              </button>
            </div>
          </form>
          {(composerFocused || prompt.length >= 800) && (
            <div className="flex items-center justify-between gap-2 px-1.5 pt-1.5 text-[11px] text-muted/55">
              <span>{composerFocused ? 'Enter to send · Shift+Enter for new line' : ''}</span>
              {prompt.length >= 800 && (
                <span className={`font-mono tabular-nums ${prompt.length >= 950 ? 'text-amber-300' : 'text-muted/65'}`}>
                  {prompt.length}/1000
                </span>
              )}
            </div>
          )}
        </div>
      </aside>

      <section aria-label="Live website preview" className={`${mobilePanel === 'preview' || expanded ? 'flex' : 'hidden md:flex'} min-h-0 min-w-0 flex-col bg-shell`}>
        <div className="flex h-fit shrink-0 items-center justify-between gap-2 border-b border-line bg-panel px-2 sm:grid sm:grid-cols-[1fr_auto_1fr]">
          <button
            type="button"
            aria-pressed={editMode}
            title={
              editMode && editDirty
                ? 'Save changes and exit edit mode'
                : editMode
                  ? 'Exit edit mode'
                  : 'Edit elements, swap media, and drag sections/cards/rows'
            }
            onClick={toggleEditMode}
            className="inline-flex min-h-11 shrink-0 items-center justify-self-start rounded-lg"
          >
            <span
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-all ${
                editMode && editDirty
                  ? 'bg-white text-black shadow-sm hover:bg-white/90'
                  : editMode
                    ? 'bg-white/15 text-white hover:bg-white/20'
                    : 'bg-white/5 text-muted hover:bg-white/10 hover:text-white'
              }`}
            >
              {editMode && editDirty ? (
                <Icon name="check" size={14} />
              ) : (
                <svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d="m5 3 14 10-6.4 1.4L9.7 20 5 3Z" /></svg>
              )}
              <span>{editMode && editDirty ? 'Save' : 'Edit'}</span>
            </span>
          </button>
          <div role="group" aria-label="Preview device" className="inline-flex items-center gap-1">
            {(['desktop', 'mobile'] as const).map(mode => {
              const label = mode === 'desktop' ? 'Desktop' : 'Mobile'
              return (
                <button
                  type="button"
                  key={mode}
                  aria-label={`${label} preview`}
                  title={`${label} preview`}
                  aria-pressed={device === mode}
                  onClick={() => setDevice(mode)}
                  className={minimalIcon}
                >
                  <Icon name={mode === 'desktop' ? 'monitor' : 'phone'} size={16} />
                </button>
              )
            })}
          </div>
          <div role="group" aria-label="Preview actions" className="flex items-center gap-1 justify-self-end">
            <button
              type="button"
              aria-label="History changelog"
              title="History changelog"
              aria-expanded={historyOpen}
              aria-pressed={historyOpen}
              className={minimalIcon}
              onClick={() => setHistoryOpen(open => !open)}
            >
              <Icon name="history" size={16} />
            </button>
            <button
              type="button"
              aria-label={expanded ? 'Exit expanded preview' : 'Expand preview'}
              title={expanded ? 'Exit expanded preview' : 'Expand preview'}
              aria-pressed={expanded}
              className={`${minimalIcon} hidden md:inline-flex`}
              onClick={() => setExpanded(!expanded)}
            >
              <Icon name={expanded ? 'collapse' : 'expand'} size={16} />
            </button>
          </div>
        </div>
        <div className="relative flex min-h-0 flex-1 justify-center overflow-hidden bg-panel p-2 sm:p-4 xl:p-5">
          <WaveguideBackground pulseKey={wavePulse} />
          <div className={`relative z-10 flex min-h-0 w-full min-w-0 flex-col overflow-hidden rounded-xl border bg-panel shadow-[0_12px_45px_#0007] ${editMode ? 'border-white/50' : 'border-line'} ${device === 'mobile' ? 'max-w-[390px]' : ''}`}>
            <iframe
              ref={iframeRef}
              key={revision}
              title={`${activeProject.name} website preview`}
              sandbox="allow-scripts"
              srcDoc={documentFor(hoverPreviewSite ?? site, imageUrls, { editMode, selectedIds: selectedItems.map(item => item.id) })}
              className="min-h-0 w-full flex-1 bg-shell"
            />
            {hoverPreviewSite && (
              <div className="pointer-events-none absolute top-2.5 right-2.5 z-20 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-medium text-[#e6f66a] backdrop-blur-sm">
                Previewing option
              </div>
            )}
          </div>
        </div>
        <div className="shrink-0 border-t border-line bg-panel">
          <div
            aria-hidden={!drawerOpen}
            className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${drawerOpen ? 'grid-rows-[1fr] opacity-100' : 'pointer-events-none grid-rows-[0fr] opacity-0'}`}
          >
            <div className="min-h-0 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-shell px-3 py-1.5 sm:px-4">
                <div role="tablist" aria-label="Filter diagnostics" className="flex items-center gap-1">
                  {([
                    { id: 'all', label: 'All', count: logs.length, dot: '' },
                    { id: 'error', label: 'Errors', count: errorCount, dot: 'bg-red-400' },
                    { id: 'warning', label: 'Warnings', count: warningCount, dot: 'bg-amber-400' },
                    { id: 'info', label: 'Info', count: infoCount, dot: 'bg-sky-400' },
                  ] as const).map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={logFilter === tab.id}
                      onClick={() => setLogFilter(tab.id)}
                      className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-medium transition-colors ${logFilter === tab.id ? 'bg-raised text-white' : 'text-muted hover:bg-raised/60 hover:text-ink'}`}
                    >
                      {tab.dot && <span aria-hidden="true" className={`size-1.5 rounded-full ${tab.dot}`} />}
                      <span>{tab.label}</span>
                      <span className="tabular-nums text-[11px] opacity-75">{tab.count}</span>
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={!logs.length}
                    onClick={() => setLogs([])}
                    title="Clear messages"
                    aria-label="Clear messages"
                    className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs text-muted transition-colors hover:bg-raised hover:text-white disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-muted"
                  >
                    <Icon name="trash" size={13} />
                    <span className="hidden sm:inline">Clear</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    title="Close panel"
                    aria-label="Close diagnostics panel"
                    className="inline-flex size-7 items-center justify-center rounded-md text-muted transition-colors hover:bg-raised hover:text-white"
                  >
                    <Icon name="close" size={14} />
                  </button>
                </div>
              </div>
              <div role="log" aria-label="Diagnostics messages" className="max-h-52 min-h-24 overflow-y-auto divide-y divide-line/60 bg-shell/60 text-xs">
                {visibleLogs.length === 0 ? (
                  <p className="px-4 py-6 text-center text-muted">
                    {logFilter === 'all' ? 'No diagnostics recorded yet.' : `No ${logFilter} messages recorded.`}
                  </p>
                ) : (
                  visibleLogs.map(entry => {
                    const tone =
                      entry.level === 'error'
                        ? 'text-red-400'
                        : entry.level === 'warning'
                          ? 'text-amber-400'
                          : 'text-sky-400'
                    return (
                      <div key={entry.id} className="flex items-start gap-2.5 px-3 py-2 sm:px-4">
                        <span className={`mt-0.5 shrink-0 ${tone}`}>
                          <Icon name={entry.level} size={14} />
                        </span>
                        <div className="min-w-0 flex-1 leading-relaxed text-ink">
                          <span className="mr-2 font-medium text-muted">{entry.source}</span>
                          <span className="wrap-break-word">{entry.message}</span>
                        </div>
                        <time className="shrink-0 tabular-nums text-[11px] text-muted">{entry.time}</time>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          </div>
          <footer className="flex min-h-9 shrink-0 items-center justify-between gap-2 px-3 text-xs text-muted sm:px-4">
            <div className="flex min-w-0 items-center gap-1">
              <button
                type="button"
                onClick={() => toggleLogFilter('error')}
                aria-expanded={drawerOpen}
                aria-label={`${errorCount} errors`}
                title="Show errors"
                className={`inline-flex h-7 items-center gap-1 rounded-md px-1.5 transition-colors hover:bg-raised ${drawerOpen && logFilter === 'error' ? 'bg-raised text-red-400' : errorCount > 0 ? 'text-red-400' : 'text-muted hover:text-ink'}`}
              >
                <Icon name="error" size={14} />
                <span className="tabular-nums">{errorCount}</span>
              </button>
              <button
                type="button"
                onClick={() => toggleLogFilter('warning')}
                aria-expanded={drawerOpen}
                aria-label={`${warningCount} warnings`}
                title="Show warnings"
                className={`inline-flex h-7 items-center gap-1 rounded-md px-1.5 transition-colors hover:bg-raised ${drawerOpen && logFilter === 'warning' ? 'bg-raised text-amber-400' : warningCount > 0 ? 'text-amber-400' : 'text-muted hover:text-ink'}`}
              >
                <Icon name="warning" size={14} />
                <span className="tabular-nums">{warningCount}</span>
              </button>
              <button
                type="button"
                onClick={() => toggleLogFilter('info')}
                aria-expanded={drawerOpen}
                aria-label={`${infoCount} info messages`}
                title="Show info messages"
                className={`inline-flex h-7 items-center gap-1 rounded-md px-1.5 transition-colors hover:bg-raised ${drawerOpen && logFilter === 'info' ? 'bg-raised text-sky-400' : infoCount > 0 ? 'text-sky-400' : 'text-muted hover:text-ink'}`}
              >
                <Icon name="info" size={14} />
                <span className="tabular-nums">{infoCount}</span>
              </button>
              <button
                type="button"
                onClick={() => toggleLogFilter(drawerOpen ? logFilter : 'all')}
                aria-expanded={drawerOpen}
                aria-label={drawerOpen ? 'Collapse diagnostics panel' : 'Expand diagnostics panel'}
                title={drawerOpen ? 'Collapse panel' : 'Open errors, warnings & info'}
                className="ml-0.5 inline-flex h-7 items-center justify-center rounded-md px-1.5 text-muted transition-colors hover:bg-raised hover:text-white"
              >
                <span className={`inline-flex transition-transform duration-200 ${drawerOpen ? '' : 'rotate-180'}`}>
                  <Icon name="chevron" size={14} />
                </span>
              </button>
            </div>
            <span className="truncate text-right">
              Version {current + 1} <span aria-hidden="true">·</span> Local session
            </span>
          </footer>
        </div>
      </section>
    </main>

    <div
      aria-hidden={!historyOpen}
      onClick={() => setHistoryOpen(false)}
      className={`fixed inset-0 z-40 bg-black/55 backdrop-blur-[1px] transition-opacity duration-200 ${historyOpen ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
    />
    <aside
      aria-label="History changelog"
      aria-hidden={!historyOpen}
      className={`fixed inset-y-0 right-0 z-50 flex w-[min(92vw,372px)] flex-col border-l border-line bg-panel shadow-2xl transition-transform duration-200 ease-out ${historyOpen ? 'translate-x-0' : 'pointer-events-none translate-x-full'}`}
    >
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-4 py-3.5">
        <div className="flex items-center gap-2">
          <Icon name="history" size={16} />
          <h2 className="text-sm font-semibold text-white">History changelog</h2>
          <span className="rounded-md bg-raised px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-muted">
            {versions.length}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setHistoryOpen(false)}
          aria-label="Close history changelog"
          className="inline-flex size-8 items-center justify-center rounded-md text-muted transition-colors hover:bg-raised hover:text-white"
        >
          <Icon name="close" size={16} />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <ol className="relative space-y-3 before:absolute before:top-3 before:bottom-3 before:left-[11px] before:w-px before:bg-line">
          {versions
            .map((version, index) => ({ version, index }))
            .reverse()
            .map(({ version, index }) => {
              const isCurrent = index === current
              return (
                <li key={index} className="relative pl-7">
                  <span
                    aria-hidden="true"
                    className={`absolute top-2.5 left-1.5 size-2.5 rounded-full border-2 border-panel ${isCurrent ? 'bg-white' : version.published ? 'bg-sky-400' : 'bg-line'}`}
                  />
                  <div className={`rounded-xl border p-3 transition-colors ${isCurrent ? 'border-white/35 bg-raised/70' : 'border-line bg-shell/80 hover:border-muted/40'}`}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[11px] font-bold text-white">V{index + 1}</span>
                        {isCurrent && (
                          <span className="rounded bg-white px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-black">
                            Current
                          </span>
                        )}
                        {version.published && (
                          <span className="rounded bg-sky-400/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-sky-400">
                            Published
                          </span>
                        )}
                      </div>
                      {version.time && (
                        <time className="tabular-nums text-[10px] text-muted">{version.time}</time>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink wrap-break-word">{version.label}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isCurrent}
                        onClick={() => rollbackToVersion(index)}
                        className="inline-flex h-7 flex-1 items-center justify-center gap-1.5 rounded-md border border-line bg-panel px-2.5 text-[11px] font-medium text-ink transition-colors hover:border-muted hover:bg-raised hover:text-white disabled:opacity-40 disabled:hover:border-line disabled:hover:bg-panel disabled:hover:text-ink"
                      >
                        <Icon name="history" size={12} />
                        <span>{isCurrent ? 'Active' : 'Roll back'}</span>
                      </button>
                      <button
                        type="button"
                        disabled={exporting}
                        onClick={() => void exportSite(version.site, index)}
                        className="inline-flex h-7 flex-1 items-center justify-center gap-1.5 rounded-md bg-white/10 px-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-white hover:text-black disabled:opacity-50"
                      >
                        <Icon name="globe" size={12} />
                        <span>Publish</span>
                      </button>
                    </div>
                  </div>
                </li>
              )
            })}
        </ol>
      </div>
    </aside>
    <div role="status" className={notice ? 'fixed right-3 bottom-12 z-10 max-w-[calc(100%-1.5rem)] rounded-lg border border-line bg-raised px-4 py-3 text-sm text-white shadow-xl' : 'sr-only'}>{notice}</div>
  </div>
}
