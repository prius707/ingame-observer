/**
 * Booking email composer for /contact. Builds a mailto: URL only — nothing is
 * sent from the page; the visitor's own mail app opens with the fields filled.
 */
import { CONTROLLER_EMAIL } from './contact.ts'

export type BookingFields = {
  event?: string
  dates?: string
  game?: string
  location?: string
  notes?: string
}

const SUBJECT = 'Observer booking'

/** Replace ASCII control characters (optionally keeping \n) with spaces. */
function stripControls(value: string, keepNewlines: boolean): string {
  let out = ''
  for (const ch of value) {
    const code = ch.charCodeAt(0)
    const control = code < 0x20 || code === 0x7f
    out += control && !(keepNewlines && ch === '\n') ? ' ' : ch
  }
  return out
}

/** One line, trimmed, no control characters, capped so URLs stay sane. */
function oneLine(value: string | undefined, max = 140): string {
  return stripControls(value ?? '', false)
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
}

function multiLine(value: string | undefined, max = 1500): string {
  return stripControls((value ?? '').replace(/\r\n?/g, '\n'), true)
    .trim()
    .slice(0, max)
}

export function bookingSubject(fields: BookingFields): string {
  const event = oneLine(fields.event, 80)
  return event ? `${SUBJECT} — ${event}` : SUBJECT
}

/** Same "Event:/Dates:" shape as the site's plain booking link, plus extras. */
export function bookingBody(fields: BookingFields): string {
  const lines = [
    `Event: ${oneLine(fields.event)}`,
    `Dates: ${oneLine(fields.dates)}`,
    `Game: ${oneLine(fields.game)}`,
    `Location: ${oneLine(fields.location)}`,
  ].map((l) => l.trimEnd())
  const notes = multiLine(fields.notes)
  return notes ? `${lines.join('\n')}\n\n${notes}\n` : `${lines.join('\n')}\n`
}

export function buildBookingMailto(fields: BookingFields): string {
  const subject = encodeURIComponent(bookingSubject(fields))
  const body = encodeURIComponent(bookingBody(fields))
  return `mailto:${CONTROLLER_EMAIL}?subject=${subject}&body=${body}`
}
