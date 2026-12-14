import { Fragment, type ReactNode } from 'react'

/** Names that must never break across lines (browsers wrap after the hyphen). */
const KEEP_TOGETHER = /(Counter-Strike)/

/** Wrap protected names in a no-wrap span; other text is left as is. */
export function keepTerms(text: string): ReactNode {
  const parts = text.split(KEEP_TOGETHER)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="nowrap">
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  )
}
