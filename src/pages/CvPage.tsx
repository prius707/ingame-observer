import { CV_SECTIONS, PARTNERS, SITE, SOCIAL, TOOLKIT_CREDIT } from '../data'
import { CV_QUOTES } from '../quotes'
import { clipForQuote } from '../clips'
import { clipPath } from '../paths'
import {
  csMajors,
  emmyEvents,
  eventStats,
  highlightEvents,
  vctInternationals,
} from '../eventInsights'
import { RouteLink } from '../components/RouteLink'
import { keepTerms } from '../components/NoWrap'
import { ArrowRight, ObsMark, StarIcon } from '../components/Icons'
import './cv.css'

/** The CV reads as a sheet of paper on screen and prints as one. */
export function CvPage() {
  const highlights = highlightEvents()
  const stats = eventStats()
  const intl = vctInternationals().length
  const majors = csMajors().length
  const win = emmyEvents('winner')[0]
  const noms = emmyEvents('nominated')
  const freelance = CV_SECTIONS.find((s) => s.title === 'Freelance')
  const stages = CV_SECTIONS.find((s) => s.title === 'Stages')

  return (
    <article className="cvp">
      <div className="wrap cvp__bar">
        <p className="k">
          <span className="tally" aria-hidden="true" />
          <span className="k__seg">Curriculum vitae</span>
          <span className="k__rule" aria-hidden="true" />
          Prints to PDF
        </p>
        <div className="cvp__actions">
          <button type="button" className="btn btn--sm" onClick={() => window.print()}>
            Print / save as PDF
          </button>
          <RouteLink to="contact" className="btn btn--live btn--sm">
            Book prius
            <ArrowRight className="arrow" size={16} />
          </RouteLink>
        </div>
      </div>

      <div className="wrap">
        <div className="sheet">
          <header className="sheet__head">
            <div className="sheet__id">
              <p className="sheet__handle">
                <ObsMark className="sheet__mark" size={22} />
                prius
              </p>
              <h1 className="sheet__name display">{SITE.legalName}</h1>
              <p className="sheet__role">{keepTerms(SITE.taglineRole)}</p>
            </div>
            <dl className="sheet__contact">
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={SOCIAL.mailto}>{SOCIAL.email}</a>
                </dd>
              </div>
              <div>
                <dt>Based</dt>
                <dd>{SOCIAL.location}. Will travel.</dd>
              </div>
              <div>
                <dt>Discord</dt>
                <dd>{SOCIAL.discordName}</dd>
              </div>
              <div>
                <dt>Web</dt>
                <dd>
                  <a href="https://ingame.observer/">ingame.observer</a>
                </dd>
              </div>
              <div>
                <dt>Elsewhere</dt>
                <dd className="sheet__links">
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
          </header>

          <section className="sheet__sec sheet__profile" aria-labelledby="cv-profile">
            <h2 id="cv-profile" className="sheet__h">
              Profile
            </h2>
            <div>
              <p className="sheet__lede">
                In-game observer for VALORANT and <span className="nowrap">Counter-Strike</span> broadcasts: the camera
                inside the game. 15+ years observing, from online cups and league nights to{' '}
                {majors} <span className="nowrap">Counter-Strike</span> Majors and all {intl} VCT internationals since 2021.
                Part of the Sports Emmy-winning VALORANT Champions Seoul 2024 coverage.
              </p>
              <ul className="sheet__facts">
                <li>
                  <b>{stats.total}</b> events listed, {stats.firstYear}&ndash;{stats.lastYear}
                </li>
                <li>
                  <b>
                    {intl}/{intl}
                  </b>{' '}
                  VCT internationals
                </li>
                <li>
                  <b>{majors}</b> CS Majors
                </li>
                <li>
                  <b>{stats.emmyWins}</b> Sports Emmy win, <b>{stats.emmyNominations}</b>{' '}
                  nominations
                </li>
              </ul>
            </div>
          </section>

          <section className="sheet__sec" aria-labelledby="cv-experience">
            <h2 id="cv-experience" className="sheet__h">
              Experience
            </h2>
            <div className="sheet__job">
              <p className="sheet__job-head">
                <b>Freelance observer</b>
                <span>{freelance?.lines[0]}</span>
              </p>
              <p>{keepTerms(freelance?.lines[1] ?? '')}.</p>
              <ul className="sheet__bullets">
                {stages?.lines.map((line) => <li key={line}>{keepTerms(line)}</li>)}
                <li>Consulting for Riot Games on observing (current).</li>
                <li>
                  Credited in VALORANT patch {TOOLKIT_CREDIT.patch} notes for the observer
                  toolkit, with {TOOLKIT_CREDIT.with}.
                </li>
              </ul>
            </div>
          </section>

          <section className="sheet__sec" aria-labelledby="cv-partners">
            <h2 id="cv-partners" className="sheet__h">
              Partners
            </h2>
            <ul className="sheet__partners">
              {PARTNERS.map((p) => (
                <li key={p.name}>
                  {p.name}
                  {p.note ? <span> ({p.note})</span> : null}
                </li>
              ))}
            </ul>
          </section>

          <section className="sheet__sec" aria-labelledby="cv-recognition">
            <h2 id="cv-recognition" className="sheet__h">
              Recognition
            </h2>
            <ul className="sheet__awards">
              {win ? (
                <li className="is-win">
                  <StarIcon size={13} />
                  <span>
                    <b>Sports Emmy winner</b> ({win.event.emmyAwardYear}), Outstanding Esports
                    Championship Coverage: {win.event.name} {win.year}
                  </span>
                </li>
              ) : null}
              {noms.map((p) => (
                <li key={`${p.year}-${p.event.name}`}>
                  <StarIcon size={13} />
                  <span>
                    <b>Sports Emmy nominated</b>: {p.event.name} {p.year}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="sheet__sec" aria-labelledby="cv-highlights">
            <h2 id="cv-highlights" className="sheet__h">
              Internationals &amp; Majors
            </h2>
            <div>
              <ol className="sheet__years">
                {highlights.map((group) => (
                  <li key={group.year}>
                    <span className="sheet__y">{group.year}</span>
                    <span className="sheet__evs">
                      {group.events.map((e, i) => (
                        <span key={e.name}>
                          {e.name}
                          {e.emmy ? (
                            <StarIcon
                              size={11}
                              className={`sheet__star sheet__star--${e.emmy}`}
                            />
                          ) : null}
                          {i < group.events.length - 1 ? ' · ' : ''}
                        </span>
                      ))}
                    </span>
                  </li>
                ))}
              </ol>
              <p className="sheet__more">
                Full list of {stats.total} events:{' '}
                <RouteLink to="events">ingame.observer/events</RouteLink>
              </p>
            </div>
          </section>

          <section className="sheet__sec sheet__reviews" aria-labelledby="cv-reviews">
            <h2 id="cv-reviews" className="sheet__h">
              On stream
            </h2>
            <ul className="sheet__quotes">
              {CV_QUOTES.map((q) => {
                const clip = clipForQuote(q.text)
                return (
                  <li key={q.text.slice(0, 32)}>
                    <blockquote>
                      <p>
                        &ldquo;
                        {q.text}
                        &rdquo;
                      </p>
                      <footer>
                        {q.attribution}
                        {clip ? (
                          <>
                            {' '}
                            &middot;{' '}
                            <RouteLink to="clips" path={clipPath(clip.slug)}>
                              clip
                            </RouteLink>
                          </>
                        ) : null}
                      </footer>
                    </blockquote>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>
      </div>
    </article>
  )
}
