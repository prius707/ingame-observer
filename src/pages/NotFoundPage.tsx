import { CLIPS } from '../clips'
import { assetPath, clipPath } from '../paths'
import { RouteLink } from '../components/RouteLink'
import { ArrowRight } from '../components/Icons'
import { QuoteText } from '../components/QuoteText'
import './notfound.css'

const S1MPLE = CLIPS.find((c) => c.file === 's1mple-1v2')

export function NotFoundPage() {
  return (
    <article className="nf wrap">
      <div className="nf__grid">
        <header className="nf__intro">
          <p className="kicker">
            <span className="tally-dot" aria-hidden="true" />
            404 &middot; No signal
          </p>
          <h1 className="page-title nf__title">Missed the play.</h1>
          <p className="page-lead">
            This URL isn&rsquo;t on the broadcast. Prius is observing a different map.
          </p>
          <nav className="nf__recover" aria-label="Still on the site">
            <RouteLink to="home" className="btn btn--light">
              Back to the pitch
            </RouteLink>
            <RouteLink to="cv" className="btn">
              CV
            </RouteLink>
            <RouteLink to="clips" className="btn">
              Clips
            </RouteLink>
            <RouteLink to="events" className="btn">
              Events
            </RouteLink>
            <RouteLink to="contact" className="btn">
              Book observing
            </RouteLink>
          </nav>
        </header>

        <figure className="nf__monitor">
          <div className="nf__bars" aria-hidden="true">
            <div className="nf__bars-top" />
            <div className="nf__bars-mid" />
            <div className="nf__bars-low" />
            <p className="nf__slate">
              <span>No signal</span>
              <b>404</b>
            </p>
          </div>
          <div className="nf__replay">
            <img
              src={assetPath('404/s1mple-1v2.jpg')}
              alt="s1mple winning a 1v2 clutch"
              width={852}
              height={480}
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </div>
          <figcaption>
            <span>
              <QuoteText text={'Also missed: s1mple\u2019s 1v2.'} />
            </span>
            {S1MPLE ? (
              <RouteLink to="clips" path={clipPath(S1MPLE.slug)} className="more-link">
                Watch the roast
                <ArrowRight className="arrow" size={15} />
              </RouteLink>
            ) : null}
          </figcaption>
        </figure>
      </div>
    </article>
  )
}
