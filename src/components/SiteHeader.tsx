import { useEffect, useId, useRef, useState } from 'react'
import { PAGE_LINKS, SITE, SOCIAL } from '../data'
import type { View } from '../paths'
import type { PageView } from '../nav'
import { PREVIEW_HOST } from '../env'
import { RouteLink } from './RouteLink'
import { ObsMark } from './Icons'
import { SocialLinks } from './SocialLinks'

const DRAWER_LINKS: { to: PageView; label: string }[] = [
  { to: 'home', label: 'Home' },
  ...PAGE_LINKS.map((l) => ({ to: l.href.slice(1) as PageView, label: l.label })),
  { to: 'contact', label: 'Book prius' },
]

export function SiteHeader({ view }: { view: View }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const drawerId = useId()
  const close = () => setMenuOpen(false)

  // Back/forward while the drawer is open.
  useEffect(() => {
    setMenuOpen(false)
  }, [view])

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 861px)')
    const onChange = () => {
      if (mq.matches) setMenuOpen(false)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.classList.toggle('menu-open', menuOpen)
    return () => document.body.classList.remove('menu-open')
  }, [menuOpen])

  useEffect(() => {
    if (!menuOpen) return
    const drawer = document.getElementById(drawerId)
    drawer?.querySelector<HTMLElement>('a[href], button')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        return
      }
      if (e.key !== 'Tab' || !drawer) return
      const nodes = [
        toggleRef.current,
        ...drawer.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      ].filter((el): el is HTMLElement => Boolean(el))
      if (nodes.length === 0) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    const toggle = toggleRef.current
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      toggle?.focus()
    }
  }, [menuOpen, drawerId])

  const headerClass = [
    'site-header',
    scrolled || view !== 'home' ? 'is-solid' : '',
    menuOpen ? 'is-open' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <header className={headerClass}>
      <div className="site-header__bar">
        <RouteLink to="home" className="brand" onClick={close}>
          <ObsMark className="brand__mark" />
          <span className="brand__word">prius</span>
          <span className="sr-only"> — home</span>
        </RouteLink>
        {PREVIEW_HOST ? (
          <a
            className="preview-pill"
            href="https://ingame.observer/"
            title="Redesign preview — open the live site"
          >
            Preview<span className="sr-only">: open the live site</span>
          </a>
        ) : null}

        <nav className="site-nav" aria-label="Site">
          {PAGE_LINKS.map((link) => {
            const to = link.href.slice(1) as PageView
            return (
              <RouteLink
                key={link.href}
                to={to}
                aria-current={view === to ? 'page' : undefined}
              >
                {link.label}
              </RouteLink>
            )
          })}
        </nav>

        <RouteLink
          to="contact"
          className="btn btn--live btn--book"
          aria-current={view === 'contact' ? 'page' : undefined}
          onClick={close}
        >
          <span className="tally tally--pulse" aria-hidden="true" />
          Book prius
        </RouteLink>

        <button
          ref={toggleRef}
          type="button"
          className={`menu-btn${menuOpen ? ' is-open' : ''}`}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls={drawerId}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="menu-btn__bars" aria-hidden="true">
            <i />
            <i />
          </span>
        </button>
      </div>

      <div
        id={drawerId}
        className={`drawer${menuOpen ? ' is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        {...(menuOpen ? {} : { hidden: true, inert: true })}
      >
        <nav aria-label="Pages">
          <ol className="drawer__list">
            {DRAWER_LINKS.map((link, i) => (
              <li key={link.to}>
                <RouteLink
                  to={link.to}
                  aria-current={view === link.to ? 'page' : undefined}
                  onClick={close}
                >
                  <span className="drawer__num" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {link.label}
                </RouteLink>
              </li>
            ))}
          </ol>
        </nav>
        <div className="drawer__meta">
          <p className="drawer__avail">
            <span className="tally" aria-hidden="true" />
            {SITE.availability}
          </p>
          <address>
            {SOCIAL.location}
            <br />
            <a href={SOCIAL.mailto}>{SOCIAL.email}</a>
          </address>
          <SocialLinks />
          <RouteLink to="privacy" className="drawer__legal" onClick={close}>
            Privacy
          </RouteLink>
        </div>
      </div>
    </header>
  )
}
