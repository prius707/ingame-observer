import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react'
import { PAGE_TITLES } from './data'
import { PAGE_DESCRIPTIONS, clipPageMeta } from './siteMeta'
import { CLIPS, clipIndexFromSlug, parseClipSlugFromLocation } from './clips'
import {
  canonicalForView,
  pathForView,
  viewFromLocation,
  type View,
} from './paths'
import { NavContext, type GoFn } from './nav'
import { SLIDER_STORAGE_KEY } from './sliderPos'
import { SiteHeader } from './components/SiteHeader'
import { SiteFooter } from './components/SiteFooter'
import { HomePage } from './pages/HomePage'
import './styles/base.css'

const CvPage = lazy(() =>
  import('./pages/CvPage').then((m) => ({ default: m.CvPage })),
)
const ClipsPage = lazy(() =>
  import('./pages/ClipsPage').then((m) => ({ default: m.ClipsPage })),
)
const EventsPage = lazy(() =>
  import('./pages/EventsPage').then((m) => ({ default: m.EventsPage })),
)
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })),
)
const PrivacyNotice = lazy(() =>
  import('./pages/PrivacyNotice').then((m) => ({ default: m.PrivacyNotice })),
)
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
)

/** Set at build time for the redesign preview deploy (see docs/redesign-preview.md). */
const PREVIEW_HOST = import.meta.env.VITE_PREVIEW_HOST as string | undefined

function PageChunkFallback() {
  return (
    <div className="page-loading" aria-busy="true">
      <p className="sr-only" role="status">
        Loading page
      </p>
    </div>
  )
}

type ChunkErrorBoundaryProps = {
  /** Remount / clear error when the active route changes. */
  resetKey: string
  onBack: () => void
  children: ReactNode
}

type ChunkErrorBoundaryState = { failed: boolean }

class ChunkErrorBoundary extends Component<
  ChunkErrorBoundaryProps,
  ChunkErrorBoundaryState
> {
  state: ChunkErrorBoundaryState = { failed: false }

  static getDerivedStateFromError(): ChunkErrorBoundaryState {
    return { failed: true }
  }

  componentDidUpdate(prev: ChunkErrorBoundaryProps) {
    if (prev.resetKey !== this.props.resetKey && this.state.failed) {
      this.setState({ failed: false })
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('lazy page chunk failed', error, info.componentStack)
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="wrap page-error">
          <p role="alert">This page failed to load.</p>
          <p>
            <button type="button" className="btn" onClick={this.props.onBack}>
              Back to home
            </button>
          </p>
        </div>
      )
    }
    return this.props.children
  }
}

function setMeta(selector: string, attr: string, value: string) {
  const el = document.querySelector<HTMLMetaElement>(selector)
  if (el) el.setAttribute(attr, value)
}

function setDocumentMeta(view: View, clipSlug?: string | null) {
  const clipIndex = view === 'clips' ? clipIndexFromSlug(clipSlug) : -1
  const clip = clipIndex >= 0 ? CLIPS[clipIndex] : null
  const { title, description } = clip
    ? clipPageMeta(clip)
    : { title: PAGE_TITLES[view], description: PAGE_DESCRIPTIONS[view] }

  document.title = title
  const canonical = canonicalForView(view, clip?.slug ?? clipSlug)
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'canonical'
    document.head.appendChild(link)
  }
  link.href = canonical
  setMeta('meta[name="description"]', 'content', description)
  setMeta('meta[property="og:url"]', 'content', canonical)
  setMeta('meta[property="og:title"]', 'content', title)
  setMeta('meta[property="og:description"]', 'content', description)
  setMeta('meta[name="twitter:title"]', 'content', title)
  setMeta('meta[name="twitter:description"]', 'content', description)
}

function App() {
  const [view, setView] = useState<View>(() => viewFromLocation())
  const [reduceMotion, setReduceMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const didNavRef = useRef(false)

  const handleClipChange = useCallback((slug: string) => {
    setDocumentMeta('clips', slug)
  }, [])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduceMotion(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const slug = view === 'clips' ? parseClipSlugFromLocation() : null
    setDocumentMeta(view, slug)
    document.body.dataset.view = view
  }, [view])

  useEffect(() => {
    const onNav = () => setView(viewFromLocation())
    window.addEventListener('hashchange', onNav)
    window.addEventListener('popstate', onNav)
    return () => {
      window.removeEventListener('hashchange', onNav)
      window.removeEventListener('popstate', onNav)
    }
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    if (!didNavRef.current) {
      didNavRef.current = true
      return
    }
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [view])

  const go = useCallback<GoFn>((next, opts) => {
    setView(next)
    const target = opts?.path ?? pathForView(next)
    if (window.location.pathname !== target || window.location.hash !== '') {
      history.pushState(null, '', target)
    }
  }, [])

  const goHome = useCallback(() => go('home'), [go])

  let page: ReactNode
  switch (view) {
    case 'home':
      page = <HomePage reduceMotion={reduceMotion} />
      break
    case 'cv':
      page = <CvPage />
      break
    case 'clips':
      page = <ClipsPage onClipChange={handleClipChange} reduceMotion={reduceMotion} />
      break
    case 'events':
      page = <EventsPage />
      break
    case 'contact':
      page = <ContactPage />
      break
    case 'privacy':
      page = <PrivacyNotice storageKey={SLIDER_STORAGE_KEY} />
      break
    default:
      page = <NotFoundPage />
  }

  return (
    <NavContext.Provider value={go}>
      <div className={`site site--${view}`}>
        <a
          className="skip-link"
          href="#main"
          onClick={(e) => {
            e.preventDefault()
            const main = document.getElementById('main')
            main?.focus()
            main?.scrollIntoView({ behavior: 'auto', block: 'start' })
          }}
        >
          Skip to content
        </a>
        <SiteHeader view={view} />
        <main id="main" className={`main main--${view}`} tabIndex={-1}>
          <ChunkErrorBoundary resetKey={view} onBack={goHome}>
            <Suspense fallback={<PageChunkFallback />}>{page}</Suspense>
          </ChunkErrorBoundary>
        </main>
        <SiteFooter view={view} />
        {PREVIEW_HOST ? (
          <a className="preview-badge" href="https://ingame.observer/">
            Redesign preview <span>&middot; live site</span>
          </a>
        ) : null}
      </div>
    </NavContext.Provider>
  )
}

export default App
