import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { CLIPS } from '../src/clipsData.ts'
import { EVENT_YEARS } from '../src/events.ts'
import { assetPath, eventPhotoSrc, httpsUrl } from '../src/paths.ts'
import { parseSavedPitch } from '../src/sliderPos.ts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function read(rel: string) {
  return fs.readFileSync(path.join(root, rel), 'utf8')
}

function walk(dir: string, acc: string[] = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name)
    if (ent.isDirectory()) walk(full, acc)
    else acc.push(full)
  }
  return acc
}

function cspDirectives(csp: string) {
  const map = new Map<string, string>()
  for (const part of csp.split(';')) {
    const trimmed = part.trim()
    if (!trimmed) continue
    const [name, ...rest] = trimmed.split(/\s+/)
    map.set(name, rest.join(' '))
  }
  return map
}

test('HTML CSP matches _headers CSP except frame-ancestors', () => {
  const index = read('index.html')
  const meta = index.match(
    /http-equiv="Content-Security-Policy"\s+content="([^"]+)"/,
  )
  assert.ok(meta, 'index.html CSP meta')
  const headers = read('public/_headers')
  const headerCsp = headers.match(/Content-Security-Policy:\s*(.+)/)
  assert.ok(headerCsp, '_headers CSP')

  const metaDirs = cspDirectives(meta[1])
  const headerDirs = cspDirectives(headerCsp[1])
  assert.equal(headerDirs.get('frame-ancestors'), "'none'")
  assert.equal(metaDirs.has('frame-ancestors'), false)
  headerDirs.delete('frame-ancestors')
  assert.deepEqual([...metaDirs.entries()].sort(), [...headerDirs.entries()].sort())

  for (const [name, value] of metaDirs) {
    if (name === 'upgrade-insecure-requests') continue
    for (const token of value.split(/\s+/).filter(Boolean)) {
      assert.ok(
        ["'self'", "'none'", "'unsafe-inline'", 'data:', 'mailto:'].includes(
          token,
        ),
        `${name} allows ${token}`,
      )
    }
  }
  assert.equal(metaDirs.get('script-src'), "'self'")
  assert.equal(metaDirs.get('script-src-attr'), "'none'")
  assert.equal(metaDirs.get('object-src'), "'none'")
})

test('security headers file uses valid syntax and clickjacking defenses', () => {
  const lines = read('public/_headers').split(/\n/)
  let headersInBlock = 0
  let sawRule = false
  for (const line of lines) {
    if (line === '' || line.startsWith('#')) continue
    if (/^\/\S*$/.test(line)) {
      if (sawRule) assert.ok(headersInBlock > 0, 'rule with no headers')
      sawRule = true
      headersInBlock = 0
      continue
    }
    assert.match(line, /^\s+[A-Za-z0-9-]+:\s+\S/, line)
    headersInBlock += 1
  }
  assert.ok(sawRule && headersInBlock > 0)
  const text = read('public/_headers')
  for (const needed of [
    'X-Frame-Options: DENY',
    'X-Content-Type-Options: nosniff',
    'Referrer-Policy: strict-origin-when-cross-origin',
    'Strict-Transport-Security:',
    'Cross-Origin-Opener-Policy: same-origin',
    'Cross-Origin-Resource-Policy: same-origin',
  ]) {
    assert.ok(text.includes(needed), needed)
  }
})

test('discord bounce page has no script and only an https refresh target', () => {
  const html = read('public/discord/index.html')
  assert.equal(/<script/i.test(html), false)
  assert.match(html, /default-src 'none'/)
  assert.match(html, /script-src 'none'/)
  assert.match(html, /name="referrer" content="no-referrer"/)
  const refresh = html.match(/http-equiv="refresh" content="0; url=([^"]+)"/)
  assert.ok(refresh)
  assert.equal(httpsUrl(refresh[1]), 'https://discord.gg/yEPsKWqVbK')
  assert.match(read('src/data.tsx'), /DISCORD_INVITE = 'https:\/\/discord\.gg\/yEPsKWqVbK'/)
})

test('outbound site URLs are https and mailto is encoded', () => {
  const data = read('src/data.tsx')
  for (const url of [
    'https://x.com/priusOBS',
    'https://www.linkedin.com/in/david-kuntz-3521847a',
    'https://liquipedia.net/valorant/Prius',
    'https://discord.gg/yEPsKWqVbK',
  ]) {
    assert.equal(httpsUrl(url), url)
    assert.ok(data.includes(url), url)
  }
  assert.match(data, /mailto:\$\{CONTROLLER_EMAIL\}/)
  assert.match(data, /encodeURIComponent\(MAIL_SUBJECT\)/)
  assert.match(data, /encodeURIComponent\(MAIL_BODY\)/)
})

test('session restore accepts only decimal pitch indexes', () => {
  assert.equal(parseSavedPitch('6', 13), 6)
  for (const junk of ['0x6', '6e0', '+6', '6.0', '06.0', '']) {
    assert.equal(parseSavedPitch(junk, 13), null, junk)
  }
})

test('encoded traversal and credential URLs never become asset or credit links', () => {
  const attacks = [
    '%2e%2e/secret',
    '%2e%2e/%2e%2e/etc/passwd',
    'event-photos/%2e%2e/index.html',
    'clips/%2e%2e/index.html',
    'foo%2fbar',
    'foo%5cbar',
    'foo%00.jpg',
    '.%2e/secret',
    'foo/.%2e/bar',
  ]
  for (const attack of attacks) {
    assert.equal(assetPath(attack), '/', attack)
  }
  assert.equal(eventPhotoSrc('event-photos/%2e%2e/index.html'), null)
  assert.equal(httpsUrl('https://user:secret@flickr.com/x'), null)
})

test('clip and event data stay inside the validated filename and slug alphabets', () => {
  for (const clip of CLIPS) {
    assert.match(clip.slug, /^[A-Za-z0-9_-]+$/)
    assert.match(clip.file, /^[A-Za-z0-9][A-Za-z0-9._-]*$/)
    assert.equal(clip.file.includes('..'), false)
  }
  for (const year of EVENT_YEARS) {
    for (const event of year.events) {
      if (!event.photo) continue
      assert.ok(eventPhotoSrc(event.photo.imageUrl), event.photo.imageUrl)
      assert.ok(httpsUrl(event.photo.pageUrl), event.photo.pageUrl)
    }
  }
})

test('public SVGs and HTML do not ship script or inline handlers', () => {
  const publicDir = path.join(root, 'public')
  for (const file of walk(publicDir)) {
    if (!/\.(svg|html)$/i.test(file)) continue
    const text = fs.readFileSync(file, 'utf8')
    assert.equal(/<script/i.test(text), false, file)
    assert.equal(/\son[a-z]+\s*=/i.test(text), false, file)
    assert.equal(/javascript:/i.test(text), false, file)
  }
})

test('repo sources do not embed private keys, cloud tokens, or cookie APIs', () => {
  const skip = new Set(['package-lock.json'])
  const files = walk(root).filter((file) => {
    const rel = path.relative(root, file)
    if (
      rel.startsWith('node_modules') ||
      rel.startsWith('dist') ||
      rel.startsWith('.git') ||
      rel.startsWith('tests')
    ) {
      return false
    }
    if (skip.has(path.basename(file))) return false
    return /\.(ts|tsx|js|mjs|html|css|json|md|yml|txt|py|svg)$/.test(file)
  })
  const secret =
    /BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|github_pat_|sk_live_[A-Za-z0-9]+|xox[baprs]-/
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8')
    assert.equal(secret.test(text), false, file)
  }
  for (const file of walk(path.join(root, 'src'))) {
    if (!/\.(ts|tsx)$/.test(file)) continue
    const text = fs.readFileSync(file, 'utf8')
    assert.equal(text.includes('document.cookie'), false, file)
    assert.equal(text.includes('localStorage'), false, file)
    assert.equal(text.includes('dangerouslySetInnerHTML'), false, file)
  }
})

test('Pages workflow stays pinned, least-privilege, and PR-safe', () => {
  const yml = read('.github/workflows/deploy-pages.yml')
  const uses = [...yml.matchAll(/uses:\s*(\S+)/g)].map((m) => m[1])
  assert.ok(uses.length >= 4)
  for (const ref of uses) {
    assert.match(ref, /@[0-9a-f]{40}$/, ref)
  }
  assert.match(yml, /^permissions:\n  contents: read$/m)
  assert.match(yml, /persist-credentials:\s*false/)
  const idTokenJobs = yml.split(/^  [a-z]/m)
  assert.equal(yml.includes('id-token: write'), true)
  const deploy = yml.slice(yml.indexOf('  deploy:'))
  const build = yml.slice(yml.indexOf('  build:'), yml.indexOf('  deploy:'))
  assert.equal(build.includes('id-token: write'), false)
  assert.equal(deploy.includes('id-token: write'), true)
  const lintAt = build.indexOf('npm run lint')
  const testAt = build.indexOf('npm test')
  const buildAt = build.indexOf('npm run build')
  assert.ok(lintAt >= 0 && testAt > lintAt && buildAt > testAt)
  assert.match(yml, /if: github.event_name != 'pull_request'/)
  void idTokenJobs
})

test('security.txt lists a contact, canonical URL, and unexpired date', () => {
  const txt = read('public/.well-known/security.txt')
  assert.match(txt, /^Contact: mailto:dj@ingame\.observer$/m)
  assert.match(
    txt,
    /^Canonical: https:\/\/ingame\.observer\/\.well-known\/security\.txt$/m,
  )
  const expires = txt.match(/^Expires: (\S+)$/m)
  assert.ok(expires)
  assert.ok(Date.parse(expires[1]) > Date.now(), expires[1])
})

test('photo mirror script allowlists https hosts and refuses credentials', () => {
  const py = read('scripts/mirror-event-photos.py')
  assert.match(py, /ALLOWED_HOSTS/)
  assert.match(py, /live\.staticflickr\.com/)
  assert.match(py, /photos\.smugmug\.com/)
  assert.match(py, /parsed\.scheme != "https"/)
  assert.match(py, /parsed\.username or parsed\.password/)
  assert.match(py, /minimum_version = ssl\.TLSVersion\.TLSv1_3/)
})
