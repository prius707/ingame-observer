import { SITE, SOCIAL } from '../data'
import { BOOKING } from '../siteMeta'
import { SECURITY_TXT } from '../contact.ts'
import type { View } from '../paths'
import { RouteLink } from './RouteLink'
import { SocialLinks } from './SocialLinks'
import { ArrowLeft, ArrowRight } from './Icons'

function FooterCta() {
  return (
    <section className="cta" aria-labelledby="cta-title">
      <div className="wrap cta__inner">
        <p className="kicker">
          <span className="tally-dot" aria-hidden="true" />
          Booking
        </p>
        <h2 id="cta-title" className="cta__title">
          Chair&rsquo;s <span>open.</span>
        </h2>
        <div className="cta__side">
          <p className="cta__lead">{SITE.positioning}</p>
          <p className="cta__avail">{SITE.availability}</p>
          <div className="cta__actions">
            <RouteLink to="contact" className="btn btn--light btn--lg">
              {BOOKING.longLabel}
              <ArrowRight className="arrow" />
            </RouteLink>
            <a className="cta__email" href={SOCIAL.mailto} aria-label={BOOKING.aria}>
              {SOCIAL.email}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export function SiteFooter({ view }: { view: View }) {
  return (
    <footer className="site-footer">
      {view === 'contact' || view === 'privacy' ? null : <FooterCta />}
      <div className="wrap footer-bar">
        <div className="footer-bar__id">
          <p className="footer-bar__name">
            {SITE.legalName} <span>&middot; prius</span>
          </p>
          <p>{SOCIAL.location}</p>
        </div>
        <nav className="footer-bar__nav" aria-label="Footer">
          <RouteLink to="cv">CV</RouteLink>
          <RouteLink to="clips">Clips</RouteLink>
          <RouteLink to="events">Events</RouteLink>
          <RouteLink to="contact">Book</RouteLink>
          <RouteLink to="privacy">Privacy</RouteLink>
          <a href={SECURITY_TXT}>security.txt</a>
        </nav>
        <SocialLinks className="footer-bar__social" />
        <p className="footer-bar__fine">
          {view === 'home' ? null : (
            <RouteLink to="home" className="back-link">
              <ArrowLeft size={14} />
              Back to the pitch
            </RouteLink>
          )}
          <span>Inspiration taken from getcoleman.com</span>
        </p>
      </div>
    </footer>
  )
}
