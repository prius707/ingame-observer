#!/usr/bin/env node
/**
 * Baseline payload inventory for perf / deletion work.
 * Reports public/ bytes, which files source references, unused bytes,
 * and an estimate of `/` cold-load first-party bytes from dist/.
 *
 * Usage: node scripts/baseline-payload.mjs
 * Writes JSON to .audit/baseline-payload.json (gitignored via .audit/).
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const publicDir = path.join(root, 'public')
const distDir = path.join(root, 'dist')
const srcDir = path.join(root, 'src')
const outDir = path.join(root, '.audit')
const outFile = path.join(outDir, 'baseline-payload.json')

function walkFiles(dir) {
  /** @type {string[]} */
  const out = []
  if (!fs.existsSync(dir)) return out
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name)
    if (ent.isDirectory()) out.push(...walkFiles(full))
    else out.push(full)
  }
  return out
}

function fileSize(p) {
  try {
    return fs.statSync(p).size
  } catch {
    return 0
  }
}

function rel(p) {
  return path.relative(root, p).split(path.sep).join('/')
}

/** Collect every string-ish path-like token from source and HTML. */
function collectSourceText() {
  const files = [
    ...walkFiles(srcDir),
    path.join(root, 'index.html'),
    path.join(root, 'vite.config.ts'),
    ...walkFiles(path.join(root, 'scripts')).filter((f) =>
      /\.(py|sh|html|json|ts|mjs|js|md)$/.test(f),
    ),
  ]
  let text = ''
  for (const f of files) {
    if (!fs.existsSync(f)) continue
    if (/\.(png|jpe?g|gif|webp|mp4|woff2?)$/i.test(f)) continue
    text += fs.readFileSync(f, 'utf8') + '\n'
  }
  return text
}

function referencedPublicPaths(sourceText) {
  /** @type {Set<string>} */
  const refs = new Set()
  // Bare filenames and public-relative paths appearing in source
  const patterns = [
    /(?:event-photos|clips|flags|emotes|icons|mascot|404|discord)\/[A-Za-z0-9._\-]+/g,
    /(?:favicon\.gif|apple-touch-icon\.png|og-image\.jpg|robots\.txt|CNAME|_headers|_redirects)/g,
    /\.well-known\/[A-Za-z0-9._\-\/]+/g,
  ]
  for (const re of patterns) {
    for (const m of sourceText.matchAll(re)) refs.add(m[0].replace(/^\//, ''))
  }
  // clipsData lists `file: 'slug'` and runtime builds clips/<slug>.{mp4,jpg}
  for (const m of sourceText.matchAll(/\bfile:\s*['"]([A-Za-z0-9._-]+)['"]/g)) {
    refs.add(`clips/${m[1]}.mp4`)
    refs.add(`clips/${m[1]}.jpg`)
  }
  // Dynamic builders: flags/${code}.svg, emotes/${name}.webp
  for (const m of sourceText.matchAll(/["']code["']\s*:\s*["']([a-z]{2})["']/g)) {
    refs.add(`flags/${m[1]}.svg`)
  }
  for (const m of sourceText.matchAll(/\bcode:\s*['"]([a-z]{2})['"]/g)) {
    refs.add(`flags/${m[1]}.svg`)
  }
  // Travel flag map keys in events.ts (country codes as object keys or literals)
  for (const m of sourceText.matchAll(/\b([a-z]{2}):\s*\{\s*code:/g)) {
    refs.add(`flags/${m[1]}.svg`)
  }
  // CHAT_EMOTES = [ 'PRIUS', ... ] and emotes/${name}.webp builders
  for (const m of sourceText.matchAll(
    /CHAT_EMOTES\s*=\s*\[([\s\S]*?)\]\s*as\s*const/g,
  )) {
    for (const name of m[1].matchAll(/['"]([A-Za-z][A-Za-z0-9]+)['"]/g)) {
      refs.add(`emotes/${name[1]}.webp`)
    }
  }
  for (const m of sourceText.matchAll(/emotes\/([A-Za-z0-9._-]+)/g)) {
    const base = m[1].endsWith('.webp') ? m[1] : `${m[1]}.webp`
    refs.add(`emotes/${base.replace(/\.webp\.webp$/, '.webp')}`)
  }
  // FLAG = { au: { code: 'au', ... }, ... }
  for (const m of sourceText.matchAll(
    /\b([a-z]{2}):\s*\{\s*code:\s*['"]\1['"]/g,
  )) {
    refs.add(`flags/${m[1]}.svg`)
  }
  // Always-keep public roots that pages or hosts need even if never string-matched
  for (const keep of [
    'flags/LICENSE',
    'flags/SOURCE.txt',
    'discord/index.html',
    'CNAME',
    '_headers',
    '_redirects',
    'robots.txt',
  ]) {
    refs.add(keep)
  }
  return refs
}

function homeColdFromDist() {
  if (!fs.existsSync(distDir)) {
    return { error: 'dist/ missing; run npm run build first', bytes: 0, files: [] }
  }
  const indexHtml = path.join(distDir, 'index.html')
  const html = fs.readFileSync(indexHtml, 'utf8')
  /** @type {{ path: string, bytes: number }[]} */
  const files = [{ path: 'dist/index.html', bytes: fileSize(indexHtml) }]

  // Linked assets from index.html (script, link href)
  for (const m of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) {
    const p = path.join(distDir, m[1].replace(/^\//, ''))
    files.push({ path: rel(p), bytes: fileSize(p) })
  }
  // Favicon / apple / og if present in html
  for (const m of html.matchAll(/(?:href|content)="(\/(?:favicon\.gif|apple-touch-icon\.png|og-image\.jpg)[^"]*)"/g)) {
    const p = path.join(distDir, m[1].replace(/^\//, ''))
    if (fs.existsSync(p)) files.push({ path: rel(p), bytes: fileSize(p) })
  }
  // Also count root favicon even if only linked relatively
  for (const name of ['favicon.gif', 'apple-touch-icon.png']) {
    const p = path.join(distDir, name)
    if (fs.existsSync(p) && !files.some((f) => f.path.endsWith(name))) {
      files.push({ path: rel(p), bytes: fileSize(p) })
    }
  }

  // Fonts (and other assets) referenced from CSS url(...) — @fontsource never
  // appears in index.html, only inside the linked stylesheet. Vite emits
  // root-absolute paths like url(/assets/….woff2).
  const cssFiles = files.filter((f) => f.path.endsWith('.css'))
  for (const css of cssFiles) {
    const abs = path.join(root, css.path)
    if (!fs.existsSync(abs)) continue
    const cssText = fs.readFileSync(abs, 'utf8')
    for (const m of cssText.matchAll(/url\((['"]?)([^'")]+)\1\)/g)) {
      let ref = m[2].trim()
      if (!ref || ref.startsWith('data:')) continue
      // Skip legacy .woff when .woff2 is also declared; browsers that support
      // this stack pick woff2 and never fetch the pair.
      if (/\.woff$/i.test(ref) && !/\.woff2$/i.test(ref)) continue
      let resolved
      if (ref.startsWith('/')) {
        resolved = path.normalize(path.join(distDir, ref.replace(/^\//, '')))
      } else {
        resolved = path.normalize(path.join(path.dirname(abs), ref))
      }
      if (!resolved.startsWith(distDir) || !fs.existsSync(resolved)) continue
      files.push({ path: rel(resolved), bytes: fileSize(resolved) })
    }
  }

  // Dedupe by path
  const seen = new Set()
  const unique = []
  for (const f of files) {
    if (seen.has(f.path)) continue
    seen.add(f.path)
    unique.push(f)
  }
  const bytes = unique.reduce((s, f) => s + f.bytes, 0)
  return { bytes, files: unique }
}

function locUnder(dir, exts) {
  let lines = 0
  let files = 0
  for (const f of walkFiles(dir)) {
    if (!exts.some((e) => f.endsWith(e))) continue
    lines += fs.readFileSync(f, 'utf8').split(/\r?\n/).length
    files += 1
  }
  return { files, lines }
}

const sourceText = collectSourceText()
const refs = referencedPublicPaths(sourceText)
const publicFiles = walkFiles(publicDir).map((f) => {
  const r = path.relative(publicDir, f).split(path.sep).join('/')
  return { path: r, bytes: fileSize(f), referenced: refs.has(r) || [...refs].some((x) => r === x || r.endsWith('/' + x) || x.endsWith(r)) }
})

// Mark referenced if basename match for well-known roots, or exact relative path
for (const f of publicFiles) {
  if (f.referenced) continue
  if (refs.has(f.path)) f.referenced = true
  else if ([...refs].some((r) => r === f.path)) f.referenced = true
}

const totalPublic = publicFiles.reduce((s, f) => s + f.bytes, 0)
const unused = publicFiles.filter((f) => !f.referenced)
const unusedBytes = unused.reduce((s, f) => s + f.bytes, 0)
const usedBytes = totalPublic - unusedBytes
const home = homeColdFromDist()
const srcLoc = locUnder(srcDir, ['.ts', '.tsx', '.css'])
const testLoc = locUnder(path.join(root, 'tests'), ['.ts'])

const report = {
  generatedAt: new Date().toISOString(),
  public: {
    totalBytes: totalPublic,
    fileCount: publicFiles.length,
    referencedBytes: usedBytes,
    unusedBytes,
    unusedCount: unused.length,
    unused: unused
      .map((f) => ({ path: f.path, bytes: f.bytes }))
      .sort((a, b) => b.bytes - a.bytes),
  },
  homeColdEstimate: home,
  loc: { src: srcLoc, tests: testLoc },
  ratios: {
    homeVsPublic:
      home.bytes && totalPublic
        ? Number((totalPublic / home.bytes).toFixed(2))
        : null,
    unusedShareOfPublic: totalPublic
      ? Number((unusedBytes / totalPublic).toFixed(4))
      : null,
  },
}

fs.mkdirSync(outDir, { recursive: true })
fs.writeFileSync(outFile, JSON.stringify(report, null, 2))

const fmt = (n) => `${(n / 1024).toFixed(1)} KiB (${n} bytes)`
console.log('Wrote', rel(outFile))
console.log('public/ total:', fmt(totalPublic))
console.log('public/ referenced:', fmt(usedBytes))
console.log('public/ unused:', fmt(unusedBytes), `(${unused.length} files)`)
console.log('home cold estimate:', fmt(home.bytes || 0))
if (report.ratios.homeVsPublic != null) {
  console.log(
    'public/home ratio:',
    report.ratios.homeVsPublic + 'x (how many homes fit in full public tree)',
  )
}
console.log('src LOC:', srcLoc.lines, 'in', srcLoc.files, 'files')
if (unused.length) {
  console.log('Top unused:')
  for (const u of unused.slice(0, 15)) {
    console.log(`  ${(u.bytes / 1024).toFixed(1).padStart(8)} KiB  ${u.path}`)
  }
}
