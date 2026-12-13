/**
 * Quote text for the serif italic: Instrument Serif's italic "1" reads as an
 * "l" ("s1mple's 1v2" -> "slmple's lv2"), so digit runs render in the sans.
 */
export function QuoteText({ text }: { text: string }) {
  const parts = text.split(/(\d+)/)
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="qnum">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  )
}
