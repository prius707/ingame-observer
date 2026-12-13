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

/** VCT international LANs (regional "Stage 1 Masters" style names do not match). */
const VCT_INTERNATIONAL = /^(?:VALORANT|VCT) (Champions|Masters|LOCK\/\/IN) (.+)$/

export function findEvent(
  ref: EventRef,
  years: readonly EventYear[] = EVENT_YEARS,
): PlacedEvent | null {
  const group = years.find((y) => y.year === ref.year)
  const event = group?.events.find((e) => e.name === ref.name)
  return event ? { year: ref.year, event } : null
}

/** "VALORANT Masters Reykjavík" -> { kind: 'Masters', city: 'Reykjavík' }. */
export function vctInternationalParts(
  name: string,
): { kind: 'Champions' | 'Masters' | 'LOCK//IN'; city: string } | null {
  const m = VCT_INTERNATIONAL.exec(name)
  if (!m) return null
  return { kind: m[1] as 'Champions' | 'Masters' | 'LOCK//IN', city: m[2] }
}

export type VctSeason = {
  year: number
  /** Masters / LOCK//IN stops in calendar order (data lists newest first). */
  stops: PlacedEvent[]
  champions: PlacedEvent | null
}

/** One entry per VCT year with an international, oldest first. */
export function vctSeasons(years: readonly EventYear[] = EVENT_YEARS): VctSeason[] {
  return years
    .map((y) => {
      const intl = y.events
        .filter((e) => vctInternationalParts(e.name))
        .map((event) => ({ year: y.year, event }))
      const isChamps = (p: PlacedEvent) => vctInternationalParts(p.event.name)?.kind === 'Champions'
      return {
        year: y.year,
        stops: intl.filter((p) => !isChamps(p)).reverse(),
        champions: intl.find(isChamps) ?? null,
      }
    })
    .filter((s) => s.champions || s.stops.length > 0)
    .sort((a, b) => a.year - b.year)
}

/** Flat list of every VCT international, oldest first (season order). */
export function vctInternationals(years: readonly EventYear[] = EVENT_YEARS): PlacedEvent[] {
  return vctSeasons(years).flatMap((s) => [...s.stops, ...(s.champions ? [s.champions] : [])])
}

/** Counter-Strike Majors proper (qualifiers and Minors excluded), newest first. */
export function csMajors(years: readonly EventYear[] = EVENT_YEARS): PlacedEvent[] {
  return years.flatMap((y) =>
    y.events
      .filter((e) => e.game === 'CS' && /\bMajor\b/.test(e.name) && !/Qualifier/i.test(e.name))
      .map((event) => ({ year: y.year, event })),
  )
}

/** Counter-Strike stages for the home page strip, in display order. */
export const CS_STAGES: readonly EventRef[] = [
  { year: 2022, name: 'BLAST Premier Fall Finals' },
  { year: 2021, name: 'BLAST Premier World Final' },
  { year: 2019, name: 'IEM Sydney' },
  { year: 2018, name: 'ESL One Cologne' },
  { year: 2018, name: 'IEM World Championship' },
  { year: 2018, name: 'ESL One Belo Horizonte' },
  { year: 2017, name: 'ESL One New York' },
  { year: 2016, name: 'ESL One New York' },
]

/** Refs that exist and have a still; unknown refs are dropped. */
export function placedWithPhotos(
  refs: readonly EventRef[],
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

/** Internationals, Majors, and Emmy coverage — no qualifiers. */
export function isHighlightEvent(e: Pick<EventEntry, 'name' | 'emmy'>): boolean {
  return (
    !/Qualifier/i.test(e.name) && (Boolean(e.emmy) || HIGHLIGHT.some((re) => re.test(e.name)))
  )
}

/** Internationals, Majors, and Emmy coverage for the CV — no qualifiers. */
export function highlightEvents(
  years: readonly EventYear[] = EVENT_YEARS,
): { year: number; events: EventEntry[] }[] {
  return years
    .map((y) => ({ year: y.year, events: y.events.filter(isHighlightEvent) }))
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
