import { SITE, SOCIAL } from '../data'
import type { View } from '../paths'
import { RouteLink } from './RouteLink'
import { SocialLinks } from './SocialLinks'
import { keepTerms } from './NoWrap'
import { ArrowRight, ObsMark } from './Icons'

/** The booking call-to-action closes every page except the booking page itself. */
function FooterCta() {
  return (
    <section className="cta" aria-labelledby="cta-title">
      <div className="wrap">
        <p className="k cta__k">
          <span className="tally tally--pulse" aria-hidden="true" />
          <span className="k__seg">Availability</span>
          <span className="k__rule k__more" aria-hidden="true" />
          <span className="k__more">{SITE.availability}</span>
        </p>
        <h2 id="cta-title" className="cta__t display">
          Let&rsquo;s go <span className="accent">live.</span>
        </h2>
        <div className="cta__row">
          <div>
            <p className="lead cta__lead">
              Majors, Masters, Champions, league nights. Los Angeles based, on a plane
              whenever the event needs it.
            </p>
            <a className="cta__email" href={SOCIAL.mailto}>
              {SOCIAL.email}
            </a>
            <p className="cta__alt">
              Discord <b>{SOCIAL.discordName}</b>
              <span aria-hidden="true"> · </span>X{' '}
              <a href={SOCIAL.twitter} target="_blank" rel="noopener noreferrer">
                @priusOBS
              </a>
            </p>
          </div>
          <div className="cta__actions">
            <RouteLink to="contact" className="btn btn--live btn--lg">
              Book prius
              <ArrowRight className="arrow" />
            </RouteLink>
            <RouteLink to="cv" className="btn btn--lg">
              Read the CV
            </RouteLink>
          </div>
        </div>
      </div>
    </section>
  )
}

export function SiteFooter({ view }: { view: View }) {
  const showCta = view !== 'contact' && view !== 'privacy'
  return (
    <footer className="site-footer">
      {showCta ? <FooterCta /> : null}
      <div className="wrap foot">
        <div className="foot__brand">
          <RouteLink to="home" className="brand">
            <ObsMark className="brand__mark" />
            <span className="brand__word">prius</span>
            <span className="sr-only"> — home</span>
          </RouteLink>
          <p>
            {SITE.legalName}. {keepTerms(SITE.taglineRole)}. {SOCIAL.location}.
          </p>
        </div>
        <nav className="foot__nav" aria-label="Footer">
          <RouteLink to="events">Events</RouteLink>
          <RouteLink to="clips">Clips</RouteLink>
          <RouteLink to="cv">CV</RouteLink>
          <RouteLink to="contact">Book</RouteLink>
          <RouteLink to="privacy">Privacy</RouteLink>
          <a href={SOCIAL.mailto}>Email</a>
        </nav>
        <SocialLinks />
        <p className="foot__fine">
          <span>
            &copy; {new Date().getFullYear()} {SITE.legalName}
          </span>
          <span>
            Event photos &copy; their owners (Riot Games, ESL FACEIT Group, BLAST and others),
            credited on every still.
          </span>
        </p>
      </div>
    </footer>
  )
}
