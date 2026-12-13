import { useCallback, useEffect, useRef, useState } from 'react'
import {
  CLIPS,
  clipHash,
  clipIndexFromSlug,
  clipPageUrl,
  clipPoster,
  clipQuoteRepeatsTitle,
  clipSrc,
  parseClipSlugFromLocation,
} from '../clips'
import { clipPath, pathForView, usesClipHash } from '../paths'
import { QuoteText } from '../components/QuoteText'
import { ArrowLeft, ArrowRight, ArrowUpRight, PlayIcon, ShuffleIcon } from '../components/Icons'
import './clips.css'

const CLIP_DEFAULT_VOLUME = 0.3
const pad = (n: number) => String(n).padStart(2, '0')

export function ClipsPage({
  onClipChange,
  reduceMotion,
}: {
  onClipChange: (slug: string) => void
  reduceMotion: boolean
}) {
  const initialIndex = clipIndexFromSlug(parseClipSlugFromLocation())
  const [index, setIndex] = useState(initialIndex >= 0 ? initialIndex : 0)
  const [shouldPlay, setShouldPlay] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const volumePrefRef = useRef({ volume: CLIP_DEFAULT_VOLUME, muted: false })
  const clip = CLIPS[index]
  const twitchUrl = clipPageUrl(clip.slug)
  const total = CLIPS.length

  const applyVolumePref = useCallback((el: HTMLVideoElement | null) => {
    if (!el) return
    el.volume = volumePrefRef.current.volume
    el.muted = volumePrefRef.current.muted
  }, [])

  const select = useCallback(
    (i: number, play = true) => {
      const next = ((i % total) + total) % total
      setIndex(next)
      setShouldPlay(play)
      const slug = CLIPS[next].slug
      if (usesClipHash()) {
        const nextHash = clipHash(slug)
        if (window.location.hash !== nextHash) {
          history.replaceState(null, '', nextHash)
        }
      } else {
        const nextPath = clipPath(slug)
        if (window.location.pathname !== nextPath) {
          history.replaceState(null, '', nextPath)
        }
      }
    },
    [total],
  )

  const pickRandom = () => {
    if (total <= 1) return
    let next = index
    while (next === index) {
      next = Math.floor(Math.random() * total)
    }
    select(next)
  }

  /** Playlist picks below the fold: bring the player back into view. */
  const selectFromPlaylist = (i: number) => {
    select(i)
    const stage = stageRef.current
    if (stage && stage.getBoundingClientRect().top < 0) {
      stage.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
    }
  }

  useEffect(() => {
    const known = parseClipSlugFromLocation()
    const slug = known ?? CLIPS[0].slug
    if (usesClipHash()) {
      if (!window.location.hash.startsWith('#clips/') || !known) {
        history.replaceState(null, '', clipHash(slug))
      }
      return
    }
    const clipsRoot = pathForView('clips')
    if (
      window.location.pathname === clipsRoot ||
      window.location.pathname === `${clipsRoot}/` ||
      !known
    ) {
      history.replaceState(null, '', clipPath(slug))
    }
  }, [])

  useEffect(() => {
    onClipChange(clip.slug)
  }, [clip.slug, onClipChange])

  useEffect(() => {
    const onHash = () => {
      const i = clipIndexFromSlug(parseClipSlugFromLocation())
      if (i >= 0) {
        setIndex(i)
        setShouldPlay(false)
      }
    }
    window.addEventListener('hashchange', onHash)
    window.addEventListener('popstate', onHash)
    return () => {
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('popstate', onHash)
    }
  }, [])

  useEffect(() => {
    const el = videoRef.current
    applyVolumePref(el)
    if (!el) return
    el.setAttribute('controlsList', 'nodownload noremoteplayback')
    try {
      el.disablePictureInPicture = true
    } catch {
      /* older browsers */
    }
  }, [index, applyVolumePref])

  useEffect(() => {
    const el = videoRef.current
    if (!el || !shouldPlay) return
    applyVolumePref(el)
    void el.play().catch(() => {
      /* autoplay blocked until gesture — controls still work */
    })
  }, [index, shouldPlay, applyVolumePref])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.body.classList.contains('menu-open')) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const target = e.target
      if (
        target instanceof HTMLElement &&
        (target.closest('input, textarea, select, video, [contenteditable="true"]') ||
          target.isContentEditable)
      ) {
        return
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        select(index + 1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        select(index - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, select])

  return (
    <article className="clips">
      <header className="wrap page-head clips__head">
        <p className="k">
          <span className="tally" aria-hidden="true" />
          <span className="k__seg">Clips</span>
          <span className="k__rule" aria-hidden="true" />
          {total} from the co-stream
        </p>
        <h1 className="page-title display">
          The co-stream <span className="serif">has notes.</span>
        </h1>
        <p className="lead">
          Casters and co-streamers, live, on the camera work. Roasts, a few compliments, one
          s1mple clutch I&rsquo;ll never hear the end of. It comes with the chair.
        </p>
      </header>

      <div className="wrap clips__stage" ref={stageRef}>
        <div className="player">
          <div className="player__frame vf">
            <video
              ref={videoRef}
              key={clip.file}
              controls
              controlsList="nodownload noremoteplayback"
              disablePictureInPicture
              disableRemotePlayback
              playsInline
              preload="metadata"
              poster={clipPoster(clip.file)}
              src={clipSrc(clip.file)}
              aria-label={clip.title}
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
              onDragStart={(e) => e.preventDefault()}
              onLoadedMetadata={(e) => applyVolumePref(e.currentTarget)}
              onVolumeChange={(e) => {
                volumePrefRef.current = {
                  volume: e.currentTarget.volume,
                  muted: e.currentTarget.muted,
                }
              }}
              onEnded={() => select(index + 1)}
            />
          </div>
          <div className="player__hud" aria-hidden="true">
            <span>
              <i className="tally" /> Replay
            </span>
            <span>{clip.note}</span>
            <span>
              {pad(index + 1)} / {pad(total)}
            </span>
          </div>
        </div>

        <section className="now" aria-labelledby="now-title">
          <p className="k">
            <span className="k__seg">Now playing</span>
            <span className="k__rule" aria-hidden="true" />
            {pad(index + 1)} / {pad(total)}
          </p>
          <h2 id="now-title" className="now__title display">
            {clip.title}
          </h2>
          {clipQuoteRepeatsTitle(clip) ? null : (
            <blockquote className="now__quote serif">
              <p>
                &ldquo;
                <QuoteText text={clip.quote} />
                &rdquo;
              </p>
            </blockquote>
          )}
          <p className="now__note">{clip.note}</p>
          <div className="now__nav">
            <button
              type="button"
              className="icon-btn"
              onClick={() => select(index - 1)}
              aria-label="Previous clip"
            >
              <ArrowLeft />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => select(index + 1)}
              aria-label="Next clip"
            >
              <ArrowRight />
            </button>
            <button type="button" className="btn btn--sm" onClick={pickRandom}>
              <ShuffleIcon size={15} />
              Random
            </button>
          </div>
          {twitchUrl ? (
            <a className="more now__original" href={twitchUrl} target="_blank" rel="noopener noreferrer">
              Original on Twitch
              <ArrowUpRight size={14} />
            </a>
          ) : null}
          <p className="now__keys" aria-hidden="true">
            <kbd>&larr;</kbd> <kbd>&rarr;</kbd> change clip
          </p>
        </section>
      </div>

      <section className="wrap playlist" aria-labelledby="playlist-title">
        <h2 id="playlist-title" className="k">
          <span className="k__seg">All clips</span>
          <span className="k__rule" aria-hidden="true" />
          {total}
        </h2>
        <ul className="playlist__grid" aria-label="Clip playlist">
          {CLIPS.map((item, i) => {
            const active = i === index
            return (
              <li key={item.slug}>
                <button
                  type="button"
                  className={`pcard${active ? ' is-active' : ''}`}
                  onClick={() => selectFromPlaylist(i)}
                  aria-current={active ? 'true' : undefined}
                >
                  <span className="pcard__media">
                    <img
                      src={clipPoster(item.file)}
                      alt=""
                      width={320}
                      height={180}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="pcard__state" aria-hidden="true">
                      {active ? (
                        <>
                          <i className="tally" /> On air
                        </>
                      ) : (
                        <PlayIcon size={13} />
                      )}
                    </span>
                  </span>
                  <span className="pcard__text">
                    <span className="pcard__num" aria-hidden="true">
                      {pad(i + 1)}
                    </span>
                    <span className="pcard__title">{item.title}</span>
                    <span className="pcard__note">{item.note}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>
    </article>
  )
}
