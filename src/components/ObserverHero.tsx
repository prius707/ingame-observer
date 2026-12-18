import { useEffect, useRef, useState } from 'react'
import { HERO_SCENES } from '../heroScenes'
import { assetPath, httpsUrl } from '../paths'
import { RouteLink } from './RouteLink'
import { ArrowRight, PlayIcon, StarIcon } from './Icons'

/** Auto-director: cut to the next camera this often while the hero is on screen. */
const CUT_MS = 6500
/** After this long without pointer input the frame goes back to drifting. */
const IDLE_MS = 2400
/** Fraction of the remaining distance covered per 60 Hz frame: the "operator" lag. */
const FOLLOW = 0.07
const FPS = 30

const pad = (n: number) => String(n).padStart(2, '0')

function timecode(ms: number) {
  const frames = Math.floor((ms / 1000) * FPS)
  const s = Math.floor(frames / FPS)
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(frames % FPS)}`
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

/**
 * The home hero: an arena still in monochrome with a live camera frame that
 * shows it in colour. The frame trails the pointer like an operator would,
 * drifts on its own when left alone, and a four-camera switcher cuts between
 * arenas. Everything moving here is decorative; the switcher is the control.
 */
export function ObserverHero({ reduceMotion }: { reduceMotion: boolean }) {
  const [cam, setCam] = useState(0)
  const [auto, setAuto] = useState(true)
  const [warm, setWarm] = useState(false)
  const [active, setActive] = useState(true)
  const heroRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const lensRef = useRef<HTMLDivElement>(null)
  const tcRef = useRef<HTMLSpanElement>(null)
  const copyRef = useRef<HTMLDivElement>(null)
  const camRef = useRef(cam)
  const driftRef = useRef(true)
  const visibleRef = useRef(true)
  const placeRef = useRef<(() => void) | null>(null)
  const wakeRef = useRef<(() => void) | null>(null)
  const firstCutRef = useRef(true)
  const autoOn = auto && !reduceMotion
  const scene = HERO_SCENES[cam]
  const creditHref = httpsUrl(scene.pageUrl)

  useEffect(() => {
    camRef.current = cam
    driftRef.current = autoOn
    if (autoOn) wakeRef.current?.()
  }, [cam, autoOn])

  // Load the other cameras only when automatic cycling is active (or on manual hover/select).
  useEffect(() => {
    if (!autoOn) return
    const t = window.setTimeout(() => setWarm(true), 1400)
    return () => window.clearTimeout(t)
  }, [autoOn])

  useEffect(() => {
    if (!autoOn || !active) return
    const t = window.setInterval(() => {
      if (!visibleRef.current || document.hidden) return
      setWarm(true)
      setCam((c) => (c + 1) % HERO_SCENES.length)
    }, CUT_MS)
    return () => window.clearInterval(t)
  }, [autoOn, active, cam])

  // A cut: refocus the lens and snap the corners (CSS), re-aim in reduced motion.
  useEffect(() => {
    if (firstCutRef.current) {
      firstCutRef.current = false
      return
    }
    placeRef.current?.()
    wakeRef.current?.()
    const frame = frameRef.current
    if (!frame || reduceMotion) return
    frame.classList.remove('is-cut')
    void frame.offsetWidth
    frame.classList.add('is-cut')
  }, [cam, reduceMotion])

  useEffect(() => {
    const hero = heroRef.current
    const stage = stageRef.current
    const frame = frameRef.current
    const lens = lensRef.current
    if (!hero || !stage || !frame || !lens) return

    const narrow = window.matchMedia('(max-width: 860px)')
    const start = performance.now()
    let w = 0
    let h = 0
    let fw = 0
    let fh = 0
    let maxY = 0
    let x = 0
    let y = 0
    let tx = 0
    let ty = 0
    let lastInput = -Infinity
    let raf = 0
    let prev = 0
    let lastTc = ''

    // Aim inside the band the frame may use, so drifting never pins it to an edge.
    const target = (now: number): [number, number] => {
      const [fx, fy] = HERO_SCENES[camRef.current].focus
      const drift = driftRef.current && !reduceMotion
      const t = (now - start) / 1000
      const ax = drift ? fx + Math.sin(t * 0.23) * 0.22 : fx
      const ay = drift ? fy + Math.sin(t * 0.31 + 1.2) * 0.3 : fy
      return [
        fw / 2 + Math.max(0, w - fw) * clamp(ax, 0.04, 0.96),
        fh / 2 + Math.max(0, maxY - fh) * clamp(ay, 0.05, 0.95),
      ]
    }

    const measure = () => {
      w = stage.clientWidth
      h = stage.clientHeight
      fw = frame.offsetWidth
      fh = frame.offsetHeight
      // Desktop: keep the frame above the headline. Phones: the stage is its own band.
      const copy = copyRef.current
      const copyTop = copy
        ? copy.getBoundingClientRect().top - stage.getBoundingClientRect().top
        : h
      maxY = narrow.matches ? h : Math.min(h, Math.max(copyTop - 24, h * 0.5))
      lens.style.width = `${w}px`
      lens.style.height = `${h}px`
    }

    const place = () => {
      const left = clamp(x - fw / 2, 0, Math.max(0, w - fw))
      const top = clamp(y - fh / 2, 0, Math.max(0, maxY - fh))
      frame.style.transform = `translate3d(${left}px, ${top}px, 0)`
      lens.style.transform = `translate3d(${-left}px, ${-top}px, 0)`
    }

    measure()
    ;[x, y] = target(start)
    tx = x
    ty = y
    place()
    frame.classList.add('is-ready')

    const ro = new ResizeObserver(() => {
      measure()
      if (reduceMotion) [x, y] = target(performance.now())
      place()
    })
    ro.observe(stage)
    ro.observe(frame)
    if (copyRef.current) ro.observe(copyRef.current)

    if (reduceMotion) {
      placeRef.current = () => {
        ;[x, y] = target(performance.now())
        place()
      }
      return () => {
        ro.disconnect()
        placeRef.current = null
      }
    }

    const tick = (now: number) => {
      raf = 0
      const dt = Math.min(64, prev ? now - prev : 16.7)
      prev = now
      const idle = now - lastInput > IDLE_MS
      if (idle) [tx, ty] = target(now)
      const dx = tx - x
      const dy = ty - y
      const settled = Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25
      if (settled) {
        x = tx
        y = ty
      } else {
        const k = 1 - Math.pow(1 - FOLLOW, dt / 16.67)
        x += dx * k
        y += dy * k
      }
      place()
      if (tcRef.current && !narrow.matches) {
        const tc = timecode(now - start)
        if (tc !== lastTc) {
          lastTc = tc
          tcRef.current.textContent = tc
        }
      }
      const needsMore = driftRef.current || !idle || !settled
      if (needsMore && visibleRef.current && !document.hidden) {
        raf = requestAnimationFrame(tick)
      }
    }

    const wake = () => {
      if (raf || !visibleRef.current || document.hidden) return
      prev = 0
      raf = requestAnimationFrame(tick)
    }
    wakeRef.current = wake
    placeRef.current = () => {
      lastInput = -Infinity
      ;[tx, ty] = target(performance.now())
      wake()
    }

    const onPointer = (e: PointerEvent) => {
      // A finger dragging is a scroll, not a camera move; taps still aim.
      if (e.pointerType === 'touch' && e.type === 'pointermove') return
      const r = stage.getBoundingClientRect()
      const px = e.clientX - r.left
      const py = e.clientY - r.top
      if (px < 0 || py < 0 || px > w || py > maxY) return
      tx = px
      ty = py
      lastInput = performance.now()
      wake()
    }

    const syncActive = () => {
      const isNowActive = visibleRef.current && !document.hidden
      setActive(isNowActive)
      if (isNowActive) wake()
    }

    const io = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting
      syncActive()
    })
    io.observe(hero)

    const onVisibility = () => {
      syncActive()
    }

    hero.addEventListener('pointermove', onPointer, { passive: true })
    hero.addEventListener('pointerdown', onPointer, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    wake()

    return () => {
      cancelAnimationFrame(raf)
      wakeRef.current = null
      placeRef.current = null
      ro.disconnect()
      io.disconnect()
      hero.removeEventListener('pointermove', onPointer)
      hero.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [reduceMotion])

  const plates = (lens: boolean) =>
    HERO_SCENES.map((s, i) => {
      const load = i === 0 || warm || i === cam
      return (
        <img
          key={s.imageUrl}
          className={`hero__plate${i === cam ? ' is-on' : ''}`}
          src={load ? assetPath(s.imageUrl) : undefined}
          alt={!lens && i === cam ? s.alt : ''}
          aria-hidden={lens || i !== cam ? true : undefined}
          width={1024}
          height={683}
          decoding="async"
          fetchPriority={i === 0 ? 'high' : 'low'}
          draggable={false}
          style={{ objectPosition: `${s.focus[0] * 100}% ${s.focus[1] * 100}%` }}
        />
      )
    })

  return (
    <section className="hero" ref={heroRef} aria-labelledby="hero-title">
      <div className="hero__stage" ref={stageRef}>
        {plates(false)}
        <div className="hero__frame" ref={frameRef} aria-hidden="true">
          <div className="hero__lens" ref={lensRef}>
            {plates(true)}
          </div>
          <span className="hero__corners" />
          <span className="hero__cross" />
          <span className="hero__tag hero__tag--cam">CAM {cam + 1}</span>
          <span className="hero__tag hero__tag--pgm">
            <i className="tally" />
            PGM
          </span>
          <span className="hero__lower">
            <b>{scene.name}</b>
            <span>{scene.year}</span>
          </span>
          <span className="hero__tc" ref={tcRef}>
            00:00:00:00
          </span>
        </div>
      </div>
      <div className="hero__shade" aria-hidden="true" />

      <div className="hero__inner">
        <div className="hero__copy" ref={copyRef}>
          <p className="hero__emmy">
            <StarIcon size={14} />
            <span>
              <b>Sports Emmy winner</b> VALORANT Champions Seoul 2024 coverage
            </span>
          </p>
          <p className="k hero__k">
            <span className="tally tally--pulse" aria-hidden="true" />
            <span className="k__seg">prius</span>
            <span className="k__rule" aria-hidden="true" />
            Freelance observer
          </p>
          <h1 id="hero-title" className="hero__title display">
            <span className="sr-only">prius, VALORANT and Counter-Strike observer. </span>I
            frame <span className="accent">the fight.</span>
          </h1>
          <p className="lead hero__lead">
            Casters call what I show. 15+ years observing VALORANT and{' '}
            <span className="nowrap">Counter-Strike</span>: four Majors, every VCT international since 2021, and
            Emmy-winning Champions coverage.
          </p>
          <div className="hero__ctas">
            <RouteLink to="contact" className="btn btn--live btn--lg">
              Book prius
              <ArrowRight className="arrow" />
            </RouteLink>
            <RouteLink to="clips" className="btn btn--lg hero__ghost">
              <PlayIcon size={14} />
              Watch the clips
            </RouteLink>
          </div>
        </div>

        <div className="switcher">
          <div className="switcher__head">
            <span className="switcher__title" id="switcher-title">
              Cameras
            </span>
            {reduceMotion ? null : (
              <button
                type="button"
                className="switcher__auto"
                aria-pressed={autoOn}
                aria-label="Automatic camera cuts"
                onClick={() => setAuto((a) => !a)}
              >
                <i aria-hidden="true" />
                Auto
              </button>
            )}
          </div>
          <ol className="switcher__list" aria-labelledby="switcher-title">
            {HERO_SCENES.map((s, i) => (
              <li key={s.imageUrl}>
                <button
                  type="button"
                  className={`switcher__btn${i === cam ? ' is-pgm' : ''}`}
                  aria-pressed={i === cam}
                  aria-label={`Camera ${i + 1}: ${s.name} ${s.year}`}
                  onMouseEnter={() => setWarm(true)}
                  onFocus={() => setWarm(true)}
                  onClick={() => {
                    setWarm(true)
                    setCam(i)
                    setAuto(false)
                  }}
                >
                  <span className="switcher__lamp" aria-hidden="true" />
                  <span className="switcher__cam">
                    <span className="switcher__camword">Cam </span>
                    {i + 1}
                  </span>
                  <span className="switcher__name">
                    {s.short} <span className="switcher__yr">{s.year}</span>
                  </span>
                  {i === cam && autoOn && active ? (
                    <span
                      key={`bar-${cam}`}
                      className="switcher__bar"
                      style={{ animationDuration: `${CUT_MS}ms` }}
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
              </li>
            ))}
          </ol>
          <p className="switcher__credit">
            Photo:{' '}
            {creditHref ? (
              <a href={creditHref} target="_blank" rel="noopener noreferrer">
                {scene.credit}
              </a>
            ) : (
              scene.credit
            )}
          </p>
        </div>
      </div>
    </section>
  )
}
