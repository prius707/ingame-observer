import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  AMERICAS_FLICKR_CREDIT,
  EVENT_YEARS,
  FLICKR_CREDIT,
} from '../src/events.ts'
import {
  FEATURED_EVENTS,
  emmyEvents,
  emmyLabel,
  eventStats,
  featuredEvents,
  findEvent,
  highlightEvents,
  photoCreditFor,
  shortEventName,
} from '../src/eventInsights.ts'
import { eventThumbSrc } from '../src/paths.ts'
import { HERO_STILL } from '../src/heroStill.ts'
import { CLIPS, clipForQuote } from '../src/clips.ts'
import { CV_QUOTES } from '../src/quotes.ts'
import {
  bookingBody,
  bookingSubject,
  buildBookingMailto,
} from '../src/booking.ts'
import { pitchLabel, pitchScale } from '../src/sliderPos.ts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

test('every featured event exists, has a still, and is listed once', () => {
  const featured = featuredEvents()
  assert.equal(featured.length, FEATURED_EVENTS.length, 'a featured ref did not resolve')
  const keys = featured.map((p) => `${p.year}-${p.event.name}`)
  assert.equal(new Set(keys).size, keys.length)
  assert.ok(featured[0].event.emmy === 'winner', 'lead card should be the Emmy win')
})

test('hero still copy matches the event data and is not repeated in the grid', () => {
  const photo = findEvent(HERO_STILL)?.event.photo
  assert.ok(photo, 'hero still event missing or has no photo')
  assert.equal(HERO_STILL.imageUrl, photo.imageUrl)
  assert.equal(HERO_STILL.pageUrl, photo.pageUrl)
  assert.equal(HERO_STILL.credit, photoCreditFor(photo))
  assert.ok(fs.existsSync(path.join(root, 'public', HERO_STILL.imageUrl)))
  assert.ok(
    !FEATURED_EVENTS.some((r) => r.year === HERO_STILL.year && r.name === HERO_STILL.name),
  )
})

test('event stats add up and match the Emmy copy (one win, four nominations)', () => {
  const stats = eventStats()
  const all = EVENT_YEARS.flatMap((y) => y.events)
  assert.equal(stats.total, all.length)
  assert.equal(stats.valorant + stats.cs, stats.total)
  assert.equal(stats.withPhoto, all.filter((e) => e.photo).length)
  assert.equal(stats.firstYear, Math.min(...EVENT_YEARS.map((y) => y.year)))
  assert.equal(stats.lastYear, Math.max(...EVENT_YEARS.map((y) => y.year)))
  // PITCHES and CV copy say "four nominations, one win" — update both together.
  assert.equal(stats.emmyWins, 1)
  assert.equal(stats.emmyNominations, 4)
  assert.equal(emmyEvents('winner').length, 1)
  assert.equal(emmyEvents('nominated').length, 4)
})

test('CV highlights keep every Emmy event and drop qualifiers', () => {
  const highlights = highlightEvents()
  const names = highlights.flatMap((y) => y.events.map((e) => `${y.year} ${e.name}`))
  for (const kind of ['winner', 'nominated'] as const) {
    for (const p of emmyEvents(kind)) {
      assert.ok(names.includes(`${p.year} ${p.event.name}`), `${p.event.name} missing`)
    }
  }
  assert.ok(names.every((n) => !/Qualifier/i.test(n)))
  assert.ok(names.includes('2017 PGL Major Kraków'))
  assert.ok(names.includes('2024 VALORANT Champions Seoul'))
  assert.ok(highlights.every((y) => y.events.length > 0))
})

test('photo credits: explicit credit wins, then the album host', () => {
  assert.equal(photoCreditFor({ credit: 'X', pageUrl: 'https://www.flickr.com/a' }), 'X')
  assert.equal(
    photoCreditFor({ pageUrl: 'https://www.flickr.com/photos/vctamericas/1/' }),
    AMERICAS_FLICKR_CREDIT,
  )
  assert.equal(
    photoCreditFor({ pageUrl: 'https://photos.eslgaming.com/2017/x' }),
    'ESL FACEIT Group',
  )
  assert.equal(
    photoCreditFor({ pageUrl: 'https://www.flickr.com/photos/blastesports/1/' }),
    'BLAST Esports',
  )
  assert.equal(
    photoCreditFor({ pageUrl: 'https://www.flickr.com/photos/valorantesports/1/' }),
    FLICKR_CREDIT,
  )
})

test('emmy labels and short names', () => {
  assert.equal(emmyLabel({ emmy: 'winner', emmyAwardYear: 2025 }), 'Sports Emmy winner · 2025')
  assert.equal(emmyLabel({ emmy: 'winner' }), 'Sports Emmy winner')
  assert.equal(emmyLabel({ emmy: 'nominated' }), 'Sports Emmy nominated')
  assert.equal(emmyLabel({}), null)
  assert.equal(shortEventName('VALORANT Champions Paris'), 'Champions Paris')
  assert.equal(shortEventName('BLAST Premier Fall Finals'), 'BLAST Premier Fall Finals')
})

test('every still has a same-origin webp thumb on disk, with no orphans', () => {
  const wanted = new Set<string>()
  for (const year of EVENT_YEARS) {
    for (const event of year.events) {
      if (!event.photo) continue
      const src = eventThumbSrc(event.photo.imageUrl)
      assert.ok(src, `no thumb src for ${event.photo.imageUrl}`)
      assert.ok(src.startsWith('/event-thumbs/') && src.endsWith('.webp'), src)
      assert.ok(fs.existsSync(path.join(root, 'public', src)), `missing ${src}`)
      wanted.add(src.slice('/event-thumbs/'.length))
    }
  }
  const onDisk = fs
    .readdirSync(path.join(root, 'public/event-thumbs'))
    .filter((f) => !f.startsWith('.'))
  for (const file of onDisk) assert.ok(wanted.has(file), `orphan thumb ${file}`)
  for (const bad of ['', 'clips/x.jpg', 'event-photos/../x.jpg', '//evil/x.jpg']) {
    assert.equal(eventThumbSrc(bad), null, bad)
  }
})

test('every CV quote links to its clip', () => {
  for (const q of CV_QUOTES) {
    const clip = clipForQuote(q.text)
    assert.ok(clip, `no clip for quote: ${q.text}`)
    assert.ok(CLIPS.includes(clip))
  }
  assert.equal(clipForQuote('not a quote'), null)
})

test('booking mailto keeps the Event/Dates shape and sanitises input', () => {
  const empty = buildBookingMailto({})
  assert.ok(empty.startsWith('mailto:dj@ingame.observer?subject='))
  assert.equal(bookingSubject({}), 'Observer booking')
  assert.equal(bookingBody({}), 'Event:\nDates:\nGame:\nLocation:\n')

  const fields = {
    event: '  VCT Americas\r\nStage 1 ',
    dates: '12–16 March',
    game: 'VALORANT',
    location: 'Los Angeles',
    notes: 'Line one\r\nLine two\u0007',
  }
  assert.equal(bookingSubject(fields), 'Observer booking — VCT Americas Stage 1')
  assert.equal(
    bookingBody(fields),
    'Event: VCT Americas Stage 1\nDates: 12–16 March\nGame: VALORANT\nLocation: Los Angeles\n\nLine one\nLine two\n',
  )
  const url = buildBookingMailto(fields)
  const query = new URLSearchParams(url.slice(url.indexOf('?') + 1))
  assert.equal(query.get('subject'), bookingSubject(fields))
  assert.equal(query.get('body'), bookingBody(fields))
  assert.ok(!/[\r\n]/.test(bookingSubject({ event: 'a\nb\rc' })))
  assert.ok(bookingSubject({ event: 'x'.repeat(500) }).length < 120)
  assert.ok(bookingBody({ notes: 'y'.repeat(5000) }).length < 1700)
})

test('pitch scale shrinks long pitches within bounds; labels match the slider', () => {
  let prev = Infinity
  for (const w of [10, 48, 72, 150, 220, 280, 340, 420, 480, 2000]) {
    const s = pitchScale(w)
    assert.ok(s >= 0.78 && s <= 1.7, `scale ${s} for ${w}`)
    assert.ok(s <= prev, 'scale should not grow with length')
    prev = s
  }
  assert.equal(pitchScale(0), 1)
  assert.equal(pitchScale(Number.NaN), 1)
  assert.equal(pitchLabel(0, 12), 'Soft sell')
  assert.equal(pitchLabel(6, 12), 'Balanced')
  assert.equal(pitchLabel(9, 12), 'Hard sell')
  assert.equal(pitchLabel(12, 12), 'Maximum hard sell')
})
