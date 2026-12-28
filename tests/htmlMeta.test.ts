import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  applyPageMeta,
  escapeHtml,
  injectJsonLd,
  safeJsonLdText,
} from '../src/htmlMeta.ts'
import { PERSON_JSON_LD, PERSON_JSON_LD_TEXT } from '../src/siteMeta.ts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const template = fs.readFileSync(path.join(root, 'index.html'), 'utf8')

function decodeEntities(value: string) {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
}

function attr(html: string, pattern: RegExp) {
  const match = html.match(pattern)
  assert.ok(match, `missing ${pattern}`)
  return decodeEntities(match[1])
}

test('escapeHtml encodes markup and quotes used in attributes', () => {
  assert.equal(
    escapeHtml(`Tom & "Jerry" <script>`),
    'Tom &amp; &quot;Jerry&quot; &lt;script&gt;',
  )
})

test('applyPageMeta round-trips adversarial titles and ignores $ replacement patterns', () => {
  const payloads = [
    'plain',
    'quote "inside"',
    'amp & more',
    'lt <tag>',
    'gt > tag',
    '$& $1 $$ $` $\'',
    '</title><script>alert(1)</script>',
    '"><img src=x onerror=alert(1)>',
  ]
  for (const payload of payloads) {
    const html = applyPageMeta(template, {
      title: payload,
      description: payload,
      canonical: `https://ingame.observer/${encodeURIComponent(payload)}`,
      robots: payload,
      image: 'https://ingame.observer/clips/prius.jpg',
      imageAlt: payload,
    })
    assert.equal((html.match(/<title>/g) ?? []).length, 1, payload)
    assert.equal(
      decodeEntities(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? ''),
      payload,
    )
    assert.equal(
      attr(html, /<meta\s+name="description"[\s\S]*?content="([^"]*)"/),
      payload,
    )
    assert.equal(
      attr(html, /<meta\s+property="og:title"[\s\S]*?content="([^"]*)"/),
      payload,
    )
    assert.equal(
      attr(html, /<meta\s+name="robots"[\s\S]*?content="([^"]*)"/),
      payload,
    )
    assert.equal(html.includes('<script>alert(1)</script>'), false, payload)
    assert.equal(html.includes('<img src=x'), false, payload)
  }
})

test('injectJsonLd emits one block that cannot break out of the script element', () => {
  const hostile = {
    ...PERSON_JSON_LD,
    name: 'David </script><script>alert(1)</script>',
    description: 'line\u2028sep\u2029end',
  }
  const html = injectJsonLd(template, JSON.stringify(hostile))
  const blocks = [
    ...html.matchAll(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
    ),
  ]
  assert.equal(blocks.length, 1)
  assert.equal(blocks[0][1].includes('</'), false)
  assert.equal(blocks[0][1].includes('\u2028'), false)
  assert.deepEqual(JSON.parse(blocks[0][1]), hostile)

  const again = injectJsonLd(html, PERSON_JSON_LD_TEXT)
  assert.equal(
    [...again.matchAll(/application\/ld\+json/g)].length,
    1,
    'second inject is a no-op',
  )
})

test('safeJsonLdText leaves parseable JSON for the real Person block', () => {
  const safe = safeJsonLdText(PERSON_JSON_LD_TEXT)
  assert.equal(safe.includes('<'), false)
  assert.deepEqual(JSON.parse(safe), PERSON_JSON_LD)
})
