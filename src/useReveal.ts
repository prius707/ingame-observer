import { useEffect, useRef, type DependencyList } from 'react'

/**
 * Adds `.is-in` to `[data-reveal]` descendants the first time they scroll
 * into view. The hidden starting state only exists under
 * prefers-reduced-motion: no-preference (see base.css), so content is never
 * stuck invisible for people who turned motion off.
 */
export function useReveal<T extends HTMLElement>(deps: DependencyList = []) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const els = [...root.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)')]
    if (!('IntersectionObserver' in window)) {
      for (const el of els) el.classList.add('is-in')
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-in')
          io.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
    )
    for (const el of els) io.observe(el)
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return ref
}
