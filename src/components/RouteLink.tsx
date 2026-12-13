import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { pathForView } from '../paths'
import { useGo, type PageView } from '../nav'

type RouteLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  to: PageView
  /** Override the URL (e.g. a clip deep link under /clips/...). */
  path?: string
  children: ReactNode
}

/**
 * Same-origin page link: real href (shareable, cmd/ctrl-click opens a tab),
 * plain left-clicks stay inside the SPA.
 */
export function RouteLink({ to, path, onClick, children, ...rest }: RouteLinkProps) {
  const go = useGo()
  const href = path ?? pathForView(to)
  return (
    <a
      {...rest}
      href={href}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
          return
        }
        e.preventDefault()
        go(to, path ? { path } : undefined)
      }}
    >
      {children}
    </a>
  )
}
