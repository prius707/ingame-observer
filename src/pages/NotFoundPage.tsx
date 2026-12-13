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
      <header className="nf__intro">
        <p className="k">
          <span className="tally tally--pulse" aria-hidden="true" />
          <span className="k__seg">404</span>
          <span className="k__rule" aria-hidden="true" />
          No signal
        </p>
        <h1 className="page-title display">
          Missed <span className="serif">the play.</span>
        </h1>
        <p className="lead">
          This URL isn&rsquo;t on the broadcast. Even the camera misses one now and then. Ask
          TenZ.
        </p>
        <nav className="nf__recover" aria-label="Back on air">
          <RouteLink to="home" className="btn btn--light">
            Back to the broadcast
            <ArrowRight className="arrow" />
          </RouteLink>
          <RouteLink to="events" className="btn">
            Events
          </RouteLink>
          <RouteLink to="clips" className="btn">
            Clips
          </RouteLink>
          <RouteLink to="contact" className="btn">
            Book prius
          </RouteLink>
        </nav>
      </header>

      <figure className="nf__monitor">
        <div className="nf__screen vf">
          <img
            src={assetPath('404/s1mple-1v2.jpg')}
            alt="s1mple winning a 1v2 clutch"
            width={852}
            height={480}
            decoding="async"
            draggable={false}
          />
          <span className="nf__tag nf__tag--l" aria-hidden="true">
            Replay
          </span>
          <span className="nf__tag nf__tag--r" aria-hidden="true">
            <i className="tally" />
            Missed
          </span>
          <span className="nf__big" aria-hidden="true">
            404
          </span>
        </div>
        {S1MPLE ? (
          <figcaption>
            <blockquote className="serif">
              <p>
                &ldquo;
                <QuoteText text={S1MPLE.quote} />
                &rdquo;
              </p>
            </blockquote>
            <p className="nf__by">
              <span>{S1MPLE.note}</span>
              <RouteLink to="clips" path={clipPath(S1MPLE.slug)} className="more">
                Watch the clip
                <ArrowRight className="arrow" size={15} />
              </RouteLink>
            </p>
          </figcaption>
        ) : null}
      </figure>
    </article>
  )
}
