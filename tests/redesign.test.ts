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
  CS_STAGES,
  csMajors,
  emmyEvents,
  emmyLabel,
  eventStats,
  findEvent,
  highlightEvents,
  photoCreditFor,
  placedWithPhotos,
  shortEventName,
  vctInternationalParts,
  vctInternationals,
  vctSeasons,
} from '../src/eventInsights.ts'
import { eventThumbSrc } from '../src/paths.ts'
import { HERO_SCENES } from '../src/heroScenes.ts'
import { CLIPS, clipForQuote } from '../src/clips.ts'
import { CV_QUOTES } from '../src/quotes.ts'
import {
  bookingBody,
  bookingSubject,
  buildBookingMailto,
} from '../src/booking.ts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

test('VCT internationals: 18 events, 2021-2026, Champions closes every season', () => {
  const seasons = vctSeasons()
  assert.deepEqual(
    seasons.map((s) => s.year),
    [2021, 2022, 2023, 2024, 2025, 2026],
  )
  for (const season of seasons) {
    assert.ok(season.champions, `${season.year} has no Champions`)
    assert.equal(season.stops.length, 2, `${season.year} stops`)
  }
  const all = vctInternationals()
  // Home page copy says "18 for 18" — update it with this number.
  assert.equal(all.length, 18)
  assert.ok(all.every((p) => p.event.photo), 'every international needs a still')
  assert.equal(all[0].event.name, 'VALORANT Masters Reykjavík')
  assert.equal(all[0].year, 2021)
  assert.equal(all.at(-1)?.event.name, 'VALORANT Champions Shanghai')
  // Regional "Stage 1 Masters" and Kickoffs are not internationals.
  assert.equal(vctInternationalParts('VCT North America Stage 1 Masters'), null)
  assert.equal(vctInternationalParts('VCT Americas Kickoff'), null)
  assert.deepEqual(vctInternationalParts('VCT LOCK//IN São Paulo'), {
    kind: 'LOCK//IN',
    city: 'São Paulo',
  })
  assert.deepEqual(vctInternationalParts('VALORANT Champions Los Angeles'), {
    kind: 'Champions',
    city: 'Los Angeles',
  })
})

test('Counter-Strike Majors: four, no qualifiers or Minors; CS strip resolves', () => {
  const majors = csMajors()
  // Home page copy says "four Majors" — update it with this number.
  assert.deepEqual(
    majors.map((p) => `${p.year} ${p.event.name}`),
    [
      '2019 IEM Katowice Major',
      '2018 ELEAGUE Major Boston',
      '2017 PGL Major Kraków',
      '2017 ELEAGUE Major Atlanta',
    ],
  )
  assert.ok(majors.every((p) => p.event.photo))
  const strip = placedWithPhotos(CS_STAGES)
  assert.equal(strip.length, CS_STAGES.length, 'a CS strip ref did not resolve')
  assert.ok(strip.every((p) => p.event.game === 'CS'))
  const keys = [...strip, ...majors].map((p) => `${p.year}-${p.event.name}`)
  assert.equal(new Set(keys).size, keys.length, 'strip repeats a Major')
})

test('hero cameras match the event data and are not repeated', () => {
  assert.ok(HERO_SCENES.length >= 2)
  const keys = new Set<string>()
  for (const scene of HERO_SCENES) {
    const photo = findEvent({ year: scene.year, name: scene.name })?.event.photo
    assert.ok(photo, `hero scene ${scene.name} missing or has no photo`)
    assert.equal(scene.imageUrl, photo.imageUrl)
    assert.equal(scene.pageUrl, photo.pageUrl)
    assert.equal(scene.credit, photoCreditFor(photo))
    assert.equal(scene.game, findEvent(scene)?.event.game)
    assert.ok(fs.existsSync(path.join(root, 'public', scene.imageUrl)))
    assert.ok(scene.focus.every((n) => n >= 0 && n <= 1))
    assert.ok(scene.alt.length > 20)
    keys.add(scene.imageUrl)
  }
  assert.equal(keys.size, HERO_SCENES.length)
})

test('event stats add up and match the Emmy copy (one win, four nominations)', () => {
  const stats = eventStats()
  const all = EVENT_YEARS.flatMap((y) => y.events)
  assert.equal(stats.total, all.length)
  assert.equal(stats.valorant + stats.cs, stats.total)
  assert.equal(stats.withPhoto, all.filter((e) => e.photo).length)
  assert.equal(stats.firstYear, Math.min(...EVENT_YEARS.map((y) => y.year)))
  assert.equal(stats.lastYear, Math.max(...EVENT_YEARS.map((y) => y.year)))
  // CV and home page copy say "four nominations, one win" — update them together.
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
