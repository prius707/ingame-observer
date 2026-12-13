import { useEffect, useState } from 'react'
import { CHAT_LINES, emoteSrc, parseChatText, type ChatLine } from '../chatLines'

const VISIBLE = 24

function LineText({ line, decorative }: { line: ChatLine; decorative: boolean }) {
  return (
    <>
      <span className="chat__user" style={{ color: line.color }}>
        {line.user}
      </span>
      <span className="chat__text">
        {parseChatText(line.text).map((part, j) =>
          part.type === 'emote' ? (
            <img
              key={j}
              className="chat__emote"
              src={emoteSrc(part.name)}
              alt={decorative ? '' : part.name}
              title={part.name}
              width={28}
              height={28}
              loading="lazy"
              decoding="async"
            />
          ) : (
            <span key={j}>{part.value}</span>
          ),
        )}
      </span>
    </>
  )
}

/**
 * Twitch-style chat column of curated watch-party lines (not a live feed).
 * New lines roll in from the bottom; with reduced motion it is a static log.
 */
export function ChatPanel({ reduceMotion }: { reduceMotion: boolean }) {
  // Index of the next line to post; starts with a screenful already in chat.
  const [posted, setPosted] = useState(20)

  useEffect(() => {
    if (reduceMotion) return
    let timer = 0
    const schedule = () => {
      timer = window.setTimeout(
        () => {
          if (document.visibilityState === 'visible') setPosted((n) => n + 1)
          schedule()
        },
        1300 + Math.random() * 1700,
      )
    }
    schedule()
    return () => window.clearTimeout(timer)
  }, [reduceMotion])

  const total = CHAT_LINES.length
  const rolling = Array.from({ length: Math.min(VISIBLE, posted) }, (_, i) => {
    const n = posted - Math.min(VISIBLE, posted) + i
    return { n, line: CHAT_LINES[n % total] }
  })

  return (
    <aside className="chat" aria-label="Curated watch-party chat">
      <header className="chat__head">
        <span>Watch-party chat</span>
        <span className="chat__tag">Curated</span>
      </header>
      {reduceMotion ? (
        <ol className="chat__log chat__log--static">
          {CHAT_LINES.map((line, i) => (
            <li key={`${line.user}-${i}`} className="chat__line">
              <LineText line={line} decorative={false} />
            </li>
          ))}
        </ol>
      ) : (
        <>
          <ol className="chat__log" aria-hidden="true">
            {rolling.map(({ n, line }) => (
              <li key={n} className="chat__line">
                <LineText line={line} decorative />
              </li>
            ))}
          </ol>
          <ol className="sr-only">
            {CHAT_LINES.map((line, i) => (
              <li key={`${line.user}-${i}`}>
                {line.user}: {line.text.replace(/:([A-Za-z0-9_]+):/g, '$1')}
              </li>
            ))}
          </ol>
        </>
      )}
    </aside>
  )
}
