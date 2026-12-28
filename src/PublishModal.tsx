import { useEffect, useState } from 'react'
import type { User } from 'firebase/auth'
import { Check, Copy, Download, ExternalLink, Globe, X } from 'lucide-react'
import { publishSiteToCloud, sanitizeSlug } from './cloudProjects'
import type { Site } from './builderData'

export function PublishModal({
  open,
  projectName,
  versionLabel,
  site,
  authUser,
  exporting,
  onClose,
  onSignIn,
  onDownloadHtml,
  onPublished,
}: {
  open: boolean
  projectName: string
  versionLabel: string
  site: Site
  authUser: User | null
  exporting: boolean
  onClose: () => void
  onSignIn: () => Promise<void>
  onDownloadHtml: () => Promise<void>
  onPublished: (slug: string, url: string) => void
}) {
  const defaultSlug = sanitizeSlug(`${projectName}-${versionLabel}`)
  const [slug, setSlug] = useState(defaultSlug)
  const [publishing, setPublishing] = useState(false)
  const [error, setError] = useState('')
  const [publishedUrl, setPublishedUrl] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (open) {
      setSlug(defaultSlug)
      setError('')
      setCopied(false)
    }
  }, [open, defaultSlug])

  if (!open) return null

  const handlePublish = async () => {
    if (!authUser) {
      setError('Sign in with Google to publish a live shareable link.')
      return
    }
    setPublishing(true)
    setError('')
    try {
      const result = await publishSiteToCloud(authUser, slug, projectName, versionLabel, site)
      setSlug(result.slug)
      setPublishedUrl(result.url)
      onPublished(result.slug, result.url)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not publish live preview link.')
    } finally {
      setPublishing(false)
    }
  }

  const handleCopy = async () => {
    if (!publishedUrl) return
    try {
      await navigator.clipboard.writeText(publishedUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setError('Could not copy automatically — select the URL below.')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Publish site"
        className="w-full max-w-md overflow-hidden rounded-2xl bg-[#1a1a1c]/95 shadow-[0_24px_70px_rgba(0,0,0,0.72)] backdrop-blur-xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 pt-4 pb-3">
          <div className="flex items-center gap-2">
            <Globe className="size-4 text-[#e6f66a]" />
            <h2 className="text-sm font-semibold text-white">Publish {versionLabel}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close publish dialog"
            className="inline-flex size-7 items-center justify-center rounded-lg text-white/55 transition-colors hover:bg-white/[0.08] hover:text-white"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="space-y-3 px-5 pb-5 text-xs">
          {/* Live Firestore preview link section */}
          <div className="rounded-xl bg-white/[0.045] p-3.5">
            <div className="font-semibold text-white">Live shareable link</div>
            <p className="mt-1 text-[11px] leading-relaxed text-white/55">
              Host a live read-only snapshot so anyone with the link can explore your multi-page site.
            </p>

            {authUser ? (
              <div className="mt-3 space-y-2.5">
                <div>
                  <label htmlFor="publish-slug" className="mb-1 block text-[10px] font-semibold tracking-wider text-white/45 uppercase">
                    Preview slug
                  </label>
                  <div className="flex items-center rounded-lg bg-black/30 px-2.5">
                    <span className="shrink-0 text-[11px] text-white/40">/?preview=</span>
                    <input
                      id="publish-slug"
                      type="text"
                      value={slug}
                      onChange={e => setSlug(e.target.value)}
                      placeholder="my-site-v1"
                      className="h-8 min-w-0 flex-1 bg-transparent text-[11px] text-white outline-none placeholder:text-white/30"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  disabled={publishing || !slug.trim()}
                  onClick={() => void handlePublish()}
                  className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-[#e6f66a] text-xs font-semibold text-[#111310] transition-colors hover:bg-[#eef996] disabled:opacity-50"
                >
                  <Globe className="size-3.5" />
                  <span>{publishing ? 'Publishing…' : publishedUrl ? 'Update live link' : 'Publish live link'}</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => void onSignIn()}
                className="mt-3 flex h-8 w-full items-center justify-center rounded-lg bg-[#e6f66a] text-[11px] font-semibold text-[#111310] transition-colors hover:bg-[#eef996]"
              >
                Sign in with Google to publish link
              </button>
            )}

            {publishedUrl && (
              <div className="mt-3 space-y-2 rounded-lg bg-[#e6f66a]/[0.09] p-2.5">
                <div className="text-[10px] font-semibold tracking-wide text-[#e6f66a] uppercase">
                  Live link ready
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    readOnly
                    value={publishedUrl}
                    aria-label="Published preview URL"
                    className="h-7 min-w-0 flex-1 rounded-md bg-black/35 px-2 font-mono text-[10px] text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => void handleCopy()}
                    aria-label="Copy link"
                    className="inline-flex h-7 items-center gap-1 rounded-md bg-white/[0.1] px-2 text-[10px] font-semibold text-white transition-colors hover:bg-white/[0.18]"
                  >
                    {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                  <a
                    href={publishedUrl}
                    rel="noreferrer"
                    className="inline-flex h-7 items-center justify-center rounded-md bg-white/[0.1] px-2 text-white transition-colors hover:bg-white/[0.18]"
                    title="Open published preview"
                    aria-label="Open published preview"
                  >
                    <ExternalLink className="size-3" />
                  </a>
                </div>
              </div>
            )}

            {error && (
              <p className="mt-2 rounded-lg bg-white/[0.06] px-2.5 py-1.5 text-[11px] text-white/80">
                {error}
              </p>
            )}
          </div>

          {/* Static HTML export */}
          <div className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.045] px-3.5 py-3">
            <div className="min-w-0">
              <div className="font-semibold text-white">Download HTML</div>
              <div className="truncate text-[11px] text-white/50">Single multi-page file with assets</div>
            </div>
            <button
              type="button"
              disabled={exporting}
              onClick={() => void onDownloadHtml()}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-white/[0.09] px-3 text-[11px] font-semibold text-white transition-colors hover:bg-white/[0.16] disabled:opacity-50"
            >
              <Download className="size-3.5" />
              <span>{exporting ? 'Preparing…' : 'Download'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
