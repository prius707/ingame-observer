import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { CHAT_EMOTES, CHAT_LINES, parseChatText } from '../src/chatLines.ts'
import { CLIPS } from '../src/clipsData.ts'
import { EVENT_YEARS, filterEventYears } from '../src/events.ts'
import {
  assetPath,
  eventFlagSrc,
  eventPhotoSrc,
  httpsUrl,
  viewFromPath,
} from '../src/paths.ts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

/** FX-03: adversarial assetPath inputs never leave same-origin root-relative form. */
test('property: assetPath stays same-origin for adversarial inputs', () => {
  const tokens = [
    '',
    '/',
    '//',
    '..',
    '../',
    '...',
    '\\',
    '\0',
    ':',
    'javascript:',
    'https:',
    'data:',
    '%2e%2e',
    'clips',
    'prius.mp4',
    '.',
    '-',
    '_',
    'a',
    '9',
  ]
  for (let len = 0; len <= 4; len++) {
    const pick = (n: number, acc: string[]) => {
      if (n === 0) {
        const s = acc.join('')
        const out = assetPath(s)
        assert.ok(out.startsWith('/'), `out=${out} for ${JSON.stringify(s)}`)
        assert.ok(!out.startsWith('//'), `protocol-relative for ${JSON.stringify(s)}`)
        assert.ok(!out.includes('..'), `traversal for ${JSON.stringify(s)}`)
        assert.ok(!/%2e/i.test(out), `encoded traversal for ${JSON.stringify(s)}`)
        assert.ok(!/%2f/i.test(out), `encoded slash for ${JSON.stringify(s)}`)
        assert.ok(!out.includes('\\'), `backslash for ${JSON.stringify(s)}`)
        assert.ok(
          !/^\/?[a-z][a-z0-9+.-]*:/i.test(out.slice(1)) || out === '/',
          `scheme-like out=${out} for ${JSON.stringify(s)}`,
        )
        return
      }
      for (const t of tokens) pick(n - 1, [...acc, t])
    }
    pick(len, [])
  }
  assert.equal(assetPath('clips/prius.mp4'), '/clips/prius.mp4')
  assert.equal(assetPath('//evil.example/x'), '/')
})

/** FX-24: unique year-name keys; no Showmatch duplicate of a parent row. */
test('property: event rows are unique per year and showmatches are not duplicated', () => {
  for (const year of EVENT_YEARS) {
    const names = year.events.map((e) => e.name)
    assert.equal(new Set(names).size, names.length, `dup names in ${year.year}`)
    for (const name of names) {
      if (!/Showmatch$/i.test(name)) continue
      const parent = name.replace(/\s+Showmatch$/i, '')
      assert.ok(
        !names.includes(parent),
        `${year.year}: showmatch ${name} coexists with ${parent}`,
      )
    }
  }

  const games = ['all', 'CS', 'VALORANT'] as const
  const ranges = ['all', 'recent'] as const
  for (const game of games) {
    for (const range of ranges) {
      for (const emmyOnly of [false, true]) {
        const filtered = filterEventYears(EVENT_YEARS, {
          game,
          range,
          emmyOnly,
          now: new Date('2026-06-01T00:00:00Z'),
        })
        const keys = filtered.flatMap((y) =>
          y.events.map((e) => `${y.year}-${e.name}`),
        )
        assert.equal(
          new Set(keys).size,
          keys.length,
          `dup keys game=${game} range=${range} emmy=${emmyOnly}`,
        )
      }
    }
  }
})

/** FX-25 / FX-26: photos exist, are safe, and each still is attached once. */
test('property: event photos are self-hosted, present, and unique', () => {
  const imageUrls = new Set<string>()
  const photoIds = new Set<string>()
  const referenced = new Set<string>()
  for (const year of EVENT_YEARS) {
    for (const event of year.events) {
      const photo = event.photo
      if (!photo) continue
      assert.ok(
        !imageUrls.has(photo.imageUrl),
        `duplicate imageUrl ${photo.imageUrl}`,
      )
      imageUrls.add(photo.imageUrl)
      if (photo.id) {
        assert.ok(!photoIds.has(photo.id), `duplicate photo id ${photo.id}`)
        photoIds.add(photo.id)
      }
      referenced.add(photo.imageUrl.replace(/^event-photos\//, ''))
      assert.ok(
        eventPhotoSrc(photo.imageUrl),
        `unsafe imageUrl ${photo.imageUrl}`,
      )
      const abs = path.join(root, 'public', photo.imageUrl)
      assert.ok(fs.existsSync(abs), `missing ${photo.imageUrl}`)
      assert.ok(httpsUrl(photo.pageUrl), `non-https pageUrl ${photo.pageUrl}`)
    }
  }
  const onDisk = fs
    .readdirSync(path.join(root, 'public/event-photos'))
    .filter((f) => !f.startsWith('.'))
  for (const file of onDisk) {
    assert.ok(referenced.has(file), `orphan event photo ${file}`)
  }
})

/** FX-23: CHAT_EMOTES, used tokens, and public/emotes files are the same set. */
test('property: chat emotes match files on disk with no orphans', () => {
  const used = new Set(
    CHAT_LINES.flatMap((line) =>
      parseChatText(line.text)
        .filter((p) => p.type === 'emote')
        .map((p) => p.name),
    ),
  )
  const configured = new Set<string>(CHAT_EMOTES)
  const onDisk = new Set(
    fs
      .readdirSync(path.join(root, 'public/emotes'))
      .filter((f) => f.endsWith('.webp'))
      .map((f) => f.replace(/\.webp$/, '')),
  )
  assert.deepEqual([...configured].sort(), [...used].sort())
  assert.deepEqual([...configured].sort(), [...onDisk].sort())
})

/** Every shipped flag SVG is a valid two-letter code eventFlagSrc accepts. */
test('property: every public flag SVG is a valid eventFlagSrc code', () => {
  for (const code of fs
    .readdirSync(path.join(root, 'public/flags'))
    .filter((f) => f.endsWith('.svg'))
    .map((f) => f.replace(/\.svg$/, ''))) {
    assert.ok(eventFlagSrc(code), `flag src for ${code}`)
  }
})

/** Clip files referenced by data exist (pairs with clips tests). */
test('property: every clip file and poster exists on disk', () => {
  for (const clip of CLIPS) {
    for (const ext of ['mp4', 'jpg'] as const) {
      const rel = path.join('public/clips', `${clip.file}.${ext}`)
      assert.ok(fs.existsSync(path.join(root, rel)), rel)
    }
  }
})

/** Partial FX: /contact and /privacy route (regression from site audit). */
test('property: known paths resolve to their views', () => {
  const cases: [string, string][] = [
    ['/', 'home'],
    ['/cv', 'cv'],
    ['/clips', 'clips'],
    ['/clips/abc', 'clips'],
    ['/events', 'events'],
    ['/awards', 'events'],
    ['/contact', 'contact'],
    ['/privacy', 'privacy'],
    ['/nope', 'notfound'],
  ]
  for (const [p, view] of cases) {
    assert.equal(viewFromPath(p), view, p)
  }
})

/** GitHub Pages needs clips.html so /clips is 200, not a 301 to /clips/. */
test('vite static pages emit clips.html for the extensionless /clips route', () => {
  const viteConfig = fs.readFileSync(path.join(root, 'vite.config.ts'), 'utf8')
  assert.match(viteConfig, /path\.join\(dist, 'clips\.html'\)/)
  assert.match(viteConfig, /path\.join\(dir, 'index\.html'\)/)
})
