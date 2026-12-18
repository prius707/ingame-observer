import { Component, Suspense, lazy, type ErrorInfo, type ReactNode } from 'react'
import { ObserverHero } from '../components/ObserverHero'
import './home.css'

/** Everything below the hero: its own chunk so the first paint is just the hero. */
const HomeSections = lazy(() => import('./HomeSections'))

class SectionsErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('home sections chunk failed', error, info.componentStack)
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="wrap page-error">
          <p role="alert">The rest of the home page failed to load.</p>
          <p>
            <button
              type="button"
              className="btn"
              onClick={() => window.location.reload()}
            >
              Reload page
            </button>
          </p>
        </div>
      )
    }
    return this.props.children
  }
}

export function HomePage({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <>
      <ObserverHero reduceMotion={reduceMotion} />
      <SectionsErrorBoundary>
        <Suspense fallback={<div className="sections-loading" aria-hidden="true" />}>
          <HomeSections />
        </Suspense>
      </SectionsErrorBoundary>
    </>
  )
}
