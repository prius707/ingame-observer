/**
 * Vite base URL: `/` on the custom domain (and locally), a sub-path such as
 * `/redesign/` when a preview is served from a GitHub Pages project URL.
 */
const base = import.meta.env?.BASE_URL ?? '/'

function isSafeRelativeAsset(path: string) {
  if (!path || path.includes('..') || path.includes('\\') || path.includes('\0')) {
    return false
  }
  if (path.startsWith('/') || /^[a-z][a-z0-9+.-]*:/i.test(path)) return false
  return true
}

export function assetPath(path: string) {
  if (path.startsWith('//')) return base
  const cleaned = path.replace(/^\//, '')
  if (cleaned === '') return base
  if (!isSafeRelativeAsset(cleaned)) return `${base}`
  return `${base}${cleaned}`
}

/** Same-origin event stills only — no remote http(s) fallback. */
export function eventPhotoSrc(imageUrl: string): string | null {
  if (!imageUrl.startsWith('event-photos/')) return null
  if (!isSafeRelativeAsset(imageUrl)) return null
  return assetPath(imageUrl)
}

/**
 * Grid thumbnail for a still: event-photos/<name>.<ext> -> event-thumbs/<name>.webp
 * (built by scripts/make-event-thumbs.mjs). Same-origin only, like eventPhotoSrc.
 */
export function eventThumbSrc(imageUrl: string): string | null {
  if (!eventPhotoSrc(imageUrl)) return null
  const name = imageUrl.slice('event-photos/'.length).replace(/\.[a-z0-9]+$/i, '')
  const thumb = `event-thumbs/${name}.webp`
  if (!isSafeRelativeAsset(thumb)) return null
  return assetPath(thumb)
}

/** Same-origin flag-icons SVGs in public/flags/{cc}.svg */
export function eventFlagSrc(code: string): string | null {
  if (!/^[a-z]{2}$/.test(code)) return null
  const path = `flags/${code}.svg`
  if (!isSafeRelativeAsset(path)) return null
  return assetPath(path)
}

/** Credit / outbound links: https only. */
export function httpsUrl(url: string): string | null {
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'https:') return null
    return parsed.href
  } catch {
    return null
  }
}

export const SITE_ORIGIN = 'https://ingame.observer' as const
export const SITE_BASE_PATH = base.replace(/\/$/, '') || ''
/** Public URLs (canonicals, OG) always name the live site, wherever this build is served. */
export const SITE_URL = SITE_ORIGIN

/**
 * Drop the deploy base so routing sees app paths ('/events') whether the
 * build lives at the domain root or under '/redesign/'.
 */
export function stripBase(pathname: string, basePath: string = SITE_BASE_PATH): string {
  if (!basePath) return pathname
  if (pathname === basePath) return '/'
  if (pathname.startsWith(`${basePath}/`)) return pathname.slice(basePath.length)
  return pathname
}

export type View =
  | 'home'
  | 'privacy'
  | 'cv'
  | 'events'
  | 'clips'
  | 'contact'
  | 'notfound'

const HASH_VIEWS: Record<string, View> = {
  '#privacy': 'privacy',
  '#cv': 'cv',
  '#clips': 'clips',
  '#events': 'events',
  '#awards': 'events',
  '#contact': 'contact',
}

export function normalizePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, '') || '/'
  if (trimmed === '/index.html') return '/'
  return trimmed
}

export function viewFromHash(hash: string): View | null {
  if (hash.startsWith('#clips/')) return 'clips'
  return HASH_VIEWS[hash] ?? null
}

export function viewFromPath(pathname: string): View {
  const path = normalizePath(pathname)
  if (path === '/') return 'home'
  if (path === '/contact') return 'contact'
  if (path === '/privacy') return 'privacy'
  if (path === '/cv') return 'cv'
  if (path === '/events' || path === '/awards') return 'events'
  if (path === '/clips' || path.startsWith('/clips/')) return 'clips'
  return 'notfound'
}

/** Hash wins so #events / #clips/slug keep working. Paths are the shareable URLs. */
export function viewFromLocation(loc = window.location): View {
  return viewFromHash(loc.hash) ?? viewFromPath(stripBase(loc.pathname))
}

/** Browser path for a view, including the deploy base ('/redesign/events'). */
export function pathForView(
  view: Exclude<View, 'notfound'>,
  basePath: string = SITE_BASE_PATH,
): string {
  if (view === 'home') return `${basePath}/`
  return `${basePath}/${view}`
}

export function canonicalForView(view: View, clipSlug?: string | null): string {
  if (view === 'clips' && clipSlug) {
    return `${SITE_URL}/clips/${encodeURIComponent(clipSlug)}`
  }
  if (view === 'notfound') return `${SITE_URL}/`
  const path = pathForView(view, '')
  return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`
}

export function usesClipHash(loc = window.location): boolean {
  return loc.hash === '#clips' || loc.hash.startsWith('#clips/')
}

export function clipPath(slug: string, basePath: string = SITE_BASE_PATH): string {
  return `${basePath}/clips/${encodeURIComponent(slug)}`
}
