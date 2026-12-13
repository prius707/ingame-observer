import { Suspense, lazy } from 'react'
import { ObserverHero } from '../components/ObserverHero'
import './home.css'

/** Everything below the hero: its own chunk so the first paint is just the hero. */
const HomeSections = lazy(() => import('./HomeSections'))

export function HomePage({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <>
      <ObserverHero reduceMotion={reduceMotion} />
      <Suspense fallback={<div className="sections-loading" aria-hidden="true" />}>
        <HomeSections />
      </Suspense>
    </>
  )
}
