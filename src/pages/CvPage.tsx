import { CV_SECTIONS, SITE, SOCIAL } from '../data'
import { CV_QUOTES } from '../quotes'
import { highlightEvents } from '../eventInsights'
import { RouteLink } from '../components/RouteLink'
import { EmmyBadge } from '../components/EventBits'
import { ArrowRight } from '../components/Icons'
import { QuoteText } from '../components/QuoteText'
import './cv.css'

export function CvPage() {
  const highlights = highlightEvents()
  return (
    <article className="cv wrap">
      <header className="cv__head">
        <p className="kicker">Curriculum vitae</p>
        <h1 className="cv__name">{SITE.legalName}</h1>
        <p className="cv__role">
          <span className="cv__handle">prius</span> &mdash; {SITE.taglineRole}
        </p>
        <p className="cv__creds">{SITE.taglineCreds}</p>
        <p className="cv__pos">{SITE.positioning}</p>
        <div className="cv__actions">
          <RouteLink to="contact" className="btn btn--light">
            Book observing
            <ArrowRight className="arrow" />
          </RouteLink>
          <button type="button" className="btn" onClick={() => window.print()}>
            Print / save as PDF
          </button>
        </div>
      </header>

      <div className="cv__grid">
        <aside className="cv__side" aria-label="Contact and details">
          <dl className="facts">
            <div>
              <dt>Based</dt>
              <dd>{SOCIAL.location}</dd>
            </div>
            <div>
              <dt>Availability</dt>
              <dd>{SITE.availability}</dd>
            </div>
            <div>
              <dt>Games</dt>
              <dd>VALORANT &middot; Counter-Strike</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={SOCIAL.mailto}>{SOCIAL.email}</a>
              </dd>
            </div>
            <div>
              <dt>Elsewhere</dt>
              <dd className="facts__links">
                <a href={SOCIAL.twitter} target="_blank" rel="noopener noreferrer">
                  @priusOBS
                </a>
                <a href={SOCIAL.linkedin} target="_blank" rel="noopener noreferrer">
                  LinkedIn
                </a>
                <a href={SOCIAL.liquipedia} target="_blank" rel="noopener noreferrer">
                  Liquipedia
                </a>
              </dd>
            </div>
          </dl>
        </aside>

        <div className="cv__main">
          {CV_SECTIONS.map((section) => (
            <section key={section.title} className={`cv-sec cv-sec--${section.title.toLowerCase()}`}>
              <h2 className="cv-sec__title">{section.title}</h2>
              <ul className="cv-sec__list">
                {section.lines.map((line) => (
                  <li
                    key={line}
                    className={/Emmy Winner/i.test(line) ? 'is-win' : undefined}
                  >
                    {line}
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <section className="cv-sec cv-sec--highlights">
            <h2 className="cv-sec__title">Internationals &amp; Majors</h2>
            <ol className="hl">
              {highlights.map((group) => (
                <li key={group.year} className="hl__year">
                  <span className="hl__y">{group.year}</span>
                  <ul className="hl__events">
                    {group.events.map((event) => (
                      <li key={event.name}>
                        {event.name}
                        <EmmyBadge event={event} className="ebadge--inline" />
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
            <p className="cv-sec__more">
              <RouteLink to="events" className="more-link">
                Full event list
                <ArrowRight className="arrow" />
              </RouteLink>
            </p>
          </section>

          <section className="cv-sec cv-sec--reviews">
            <h2 className="cv-sec__title">Reviews</h2>
            <div className="reviews">
              {CV_QUOTES.map((q) => (
                <blockquote key={q.text.slice(0, 32)} className="review">
                  <p>
                    &ldquo;
                    <QuoteText text={q.text} />
                    &rdquo;
                  </p>
                  <footer>{q.attribution}</footer>
                </blockquote>
              ))}
            </div>
          </section>
        </div>
      </div>
    </article>
  )
}
