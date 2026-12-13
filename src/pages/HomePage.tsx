import { Suspense, lazy, useEffect, useMemo, useState } from 'react'
import { DEFAULT_PITCH, PITCHES, SITE, SOCIAL } from '../data'
import { BOOKING } from '../siteMeta'
import { assetPath, eventPhotoSrc, httpsUrl } from '../paths'
import {
  SLIDER_STORAGE_KEY,
  parseSavedPitch,
  pitchScale,
} from '../sliderPos'
import { HERO_STILL } from '../heroStill'
import { cssVars } from '../nav'
import { Fader } from '../components/Fader'
import { RouteLink } from '../components/RouteLink'
import { ArrowRight, StarIcon } from '../components/Icons'
import './home.css'

const HomeSections = lazy(() =>
  import('./HomeSections').then((m) => ({ default: m.HomeSections })),
)

const MAX = PITCHES.length - 1
const pad = (n: number) => String(n).padStart(2, '0')

const CRAWL = [
  'Book me before the other production does',
  'Sports Emmy winner',
  '15+ years in the chair',
  'Majors · Masters · Champions',
  SOCIAL.email,
  'DM @priusOBS',
]

function readSavedPos(): number {
  try {
    return (
      parseSavedPitch(sessionStorage.getItem(SLIDER_STORAGE_KEY), PITCHES.length) ??
      DEFAULT_PITCH
    )
  } catch {
    return DEFAULT_PITCH // private mode / blocked storage
  }
}

function useLaClock(): string {
  const fmt = useMemo(
    () =>
      new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Los_Angeles',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }),
    [],
  )
  const [now, setNow] = useState(() => fmt.format(new Date()))
  useEffect(() => {
    const id = window.setInterval(() => setNow(fmt.format(new Date())), 15_000)
    return () => window.clearInterval(id)
  }, [fmt])
  return now
}

function Hero({ reduceMotion }: { reduceMotion: boolean }) {
  const [pos, setPos] = useState(readSavedPos)
  const pitch = PITCHES[pos]
  const time = useLaClock()

  useEffect(() => {
    try {
      sessionStorage.setItem(SLIDER_STORAGE_KEY, String(pos))
    } catch {
      /* ignore */
    }
  }, [pos])

  // ← / → nudge the fader from anywhere on the page (not while typing, in a
  // video, or with the menu open). Up/down stay free for scrolling.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (document.body.classList.contains('menu-open')) return
      const t = e.target
      if (
        t instanceof HTMLElement &&
        (t.closest('input, textarea, select, video, dialog, [contenteditable="true"]') ||
          t.isContentEditable)
      ) {
        return
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        setPos((p) => Math.min(p + 1, MAX))
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        setPos((p) => Math.max(p - 1, 0))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const tally = pos >= 8 ? 'pgm' : pos >= 4 ? 'pvw' : 'stby'
  const tallyLabel = tally === 'pgm' ? 'On air' : tally === 'pvw' ? 'Preview' : 'Standby'
  const hot = pos >= MAX - 1
  const stillSrc = eventPhotoSrc(HERO_STILL.imageUrl)
  const stillHref = httpsUrl(HERO_STILL.pageUrl)

  const heroClass = [
    'hero',
    `hero--${tally}`,
    hot ? 'is-hot' : '',
    pos === MAX ? 'is-max' : '',
    reduceMotion ? 'is-still' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <section className={heroClass} aria-labelledby="hero-title">
      <div className="hero__bg" aria-hidden="true">
        {stillSrc ? <img src={stillSrc} alt="" decoding="async" /> : null}
      </div>

      <div className="hero__frame">
        <div className="hud hud--top">
          <span className="hud__tally" aria-hidden="true">
            <i />
            {tallyLabel}
          </span>
          <span className="hud__cam" aria-hidden="true">
            Cam 1 &mdash; Observer
          </span>
          <span className="hud__bug" aria-hidden="true">
            <StarIcon size={12} />
            Sports Emmy winner
          </span>
        </div>

        <div className="pitch">
          {PITCHES.map((p, i) => (
            <div
              key={i}
              className="pitch__item pitch__guide"
              style={cssVars({ '--s': pitchScale(p.weight) })}
              aria-hidden="true"
              inert
            >
              {p.content}
            </div>
          ))}
          <div className="pitch__live" aria-live="polite">
            <div
              key={pos}
              className="pitch__item"
              style={cssVars({ '--s': pitchScale(pitch.weight) })}
            >
              {pitch.content}
            </div>
          </div>
        </div>

        <Fader pos={pos} max={MAX} onChange={setPos} />

        <div className="hero__foot">
          <h1 id="hero-title" className="hero__title">
            <span>{SITE.taglineRole}</span>
            <span className="hero__creds">{SITE.taglineCreds}</span>
          </h1>
          <div className="hero__cta">
            <RouteLink to="contact" className="btn btn--light">
              {BOOKING.longLabel}
              <ArrowRight className="arrow" />
            </RouteLink>
            <p className="hero__avail">{SITE.availability}</p>
          </div>
        </div>

        <div className="hud hud--bottom">
          <span aria-hidden="true">
            LA {time} PT &middot; {pad(pos + 1)}/{pad(MAX + 1)}
          </span>
          {stillSrc ? (
            <span className="hud__credit">
              Still:{' '}
              {stillHref ? (
                <a href={stillHref} target="_blank" rel="noopener noreferrer">
                  {HERO_STILL.name} {HERO_STILL.year}
                </a>
              ) : (
                `${HERO_STILL.name} ${HERO_STILL.year}`
              )}{' '}
              &middot; {HERO_STILL.credit}
            </span>
          ) : null}
        </div>
      </div>

      {pos >= 9 ? (
        <div className="fx" aria-hidden="true">
          <span className={`stamp stamp--a${pos >= MAX - 1 ? ' is-on' : ''}`}>Book me</span>
          <span className={`stamp stamp--b${pos === MAX ? ' is-on' : ''}`}>Act now</span>
          <span className={`stamp stamp--c${pos === MAX ? ' is-on' : ''}`}>@priusOBS</span>
        </div>
      ) : null}

      {pos >= 10 && !reduceMotion ? (
        <div className="bear" aria-hidden="true">
          <img
            src={assetPath('mascot/tactibear.webp')}
            alt=""
            width={220}
            height={207}
            decoding="async"
          />
        </div>
      ) : null}

      {hot ? (
        <div className="crawl" aria-hidden="true">
          <span className="crawl__tag">Breaking</span>
          <div className="crawl__viewport">
            <div className="crawl__track">
              {[...CRAWL, ...CRAWL].map((text, i) => (
                <span key={i}>{text}</span>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}

export function HomePage({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <div className="home">
      <Hero reduceMotion={reduceMotion} />
      <Suspense fallback={<div className="home-loading" aria-hidden="true" />}>
        <HomeSections />
      </Suspense>
    </div>
  )
}
