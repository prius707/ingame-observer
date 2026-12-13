/**
 * Derived views over EVENT_YEARS: headline stats, curated "featured" stills,
 * CV highlights, and photo credits. Pure functions so tests can pin them.
 */
import {
  AMERICAS_FLICKR_CREDIT,
  EVENT_YEARS,
  FLICKR_CREDIT,
  type EventEntry,
  type EventPhoto,
  type EventYear,
} from './events.ts'

export type PlacedEvent = { year: number; event: EventEntry }
export type EventRef = { year: number; name: string }

/** Home page "Stages" grid, in display order. The first one renders large. */
export const FEATURED_EVENTS: readonly EventRef[] = [
  { year: 2024, name: 'VALORANT Champions Seoul' },
  { year: 2023, name: 'VALORANT Champions Los Angeles' },
  { year: 2026, name: 'VALORANT Champions Shanghai' },
  { year: 2022, name: 'VALORANT Champions Istanbul' },
  { year: 2019, name: 'IEM Katowice Major' },
  { year: 2025, name: 'VALORANT Champions Paris' },
  { year: 2018, name: 'ELEAGUE Major Boston' },
  { year: 2022, name: 'BLAST Premier Fall Finals' },
  { year: 2017, name: 'PGL Major Kraków' },
]

export function findEvent(
  ref: EventRef,
  years: readonly EventYear[] = EVENT_YEARS,
): PlacedEvent | null {
  const group = years.find((y) => y.year === ref.year)
  const event = group?.events.find((e) => e.name === ref.name)
  return event ? { year: ref.year, event } : null
}

/** Featured refs that exist and have a still; unknown refs are dropped. */
export function featuredEvents(
  refs: readonly EventRef[] = FEATURED_EVENTS,
  years: readonly EventYear[] = EVENT_YEARS,
): PlacedEvent[] {
  return refs
    .map((ref) => findEvent(ref, years))
    .filter((p): p is PlacedEvent => Boolean(p?.event.photo))
}

export type EventStats = {
  total: number
  valorant: number
  cs: number
  withPhoto: number
  firstYear: number
  lastYear: number
  emmyWins: number
  emmyNominations: number
}

export function eventStats(years: readonly EventYear[] = EVENT_YEARS): EventStats {
  const all = years.flatMap((y) => y.events)
  const yearList = years.map((y) => y.year)
  return {
    total: all.length,
    valorant: all.filter((e) => e.game === 'VALORANT').length,
    cs: all.filter((e) => e.game === 'CS').length,
    withPhoto: all.filter((e) => e.photo).length,
    firstYear: yearList.length ? Math.min(...yearList) : 0,
    lastYear: yearList.length ? Math.max(...yearList) : 0,
    emmyWins: all.filter((e) => e.emmy === 'winner').length,
    emmyNominations: all.filter((e) => e.emmy === 'nominated').length,
  }
}

/** Every Emmy-recognised event, newest first. */
export function emmyEvents(
  kind: 'winner' | 'nominated',
  years: readonly EventYear[] = EVENT_YEARS,
): PlacedEvent[] {
  return years.flatMap((y) =>
    y.events.filter((e) => e.emmy === kind).map((event) => ({ year: y.year, event })),
  )
}

/** "VALORANT Champions Paris" -> "Champions Paris" for tight lists. */
export function shortEventName(name: string): string {
  return name.replace(/^VALORANT\s+/, '')
}

const HIGHLIGHT = [
  /^VALORANT Champions\b/,
  /^VALORANT Masters\b/,
  /^VCT LOCK\/\/IN\b/,
  /\bMajor\b/,
]

/** Internationals, Majors, and Emmy coverage for the CV — no qualifiers. */
export function highlightEvents(
  years: readonly EventYear[] = EVENT_YEARS,
): { year: number; events: EventEntry[] }[] {
  return years
    .map((y) => ({
      year: y.year,
      events: y.events.filter(
        (e) =>
          !/Qualifier/i.test(e.name) &&
          (Boolean(e.emmy) || HIGHLIGHT.some((re) => re.test(e.name))),
      ),
    }))
    .filter((y) => y.events.length > 0)
}

/** Who to credit for a still (explicit credit wins, then the album host). */
export function photoCreditFor(photo: Pick<EventPhoto, 'credit' | 'pageUrl'>): string {
  if (photo.credit) return photo.credit
  const url = photo.pageUrl
  if (url.includes('vctamericas')) return AMERICAS_FLICKR_CREDIT
  if (url.includes('eslgaming.com') || url.includes('smugmug.com')) {
    return 'ESL FACEIT Group'
  }
  if (url.includes('blast')) return 'BLAST Esports'
  return FLICKR_CREDIT
}

export type EmmyKind = EventEntry['emmy']

export function emmyLabel(event: Pick<EventEntry, 'emmy' | 'emmyAwardYear'>): string | null {
  if (event.emmy === 'winner') {
    return event.emmyAwardYear
      ? `Sports Emmy winner · ${event.emmyAwardYear}`
      : 'Sports Emmy winner'
  }
  if (event.emmy === 'nominated') return 'Sports Emmy nominated'
  return null
}
