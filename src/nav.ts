import { createContext, useContext, type CSSProperties } from 'react'
import type { View } from './paths'

export type PageView = Exclude<View, 'notfound'>
/** Navigate inside the SPA. `path` overrides the view's default URL (clip deep links). */
export type GoFn = (next: PageView, opts?: { path?: string }) => void

export const NavContext = createContext<GoFn>(() => {})

export function useGo(): GoFn {
  return useContext(NavContext)
}

/** Typed CSS custom properties for inline style objects. */
export function cssVars(vars: Record<string, string | number>): CSSProperties {
  return vars as CSSProperties
}
