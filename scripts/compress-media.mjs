#!/usr/bin/env node
/**
 * Recompress public/clips/*.mp4 and public/event-photos/* in place (atomic replace).
 * Keeps originals only if --dry-run. Target: cut total public/ bytes by ~2×.
 *
 * Usage:
 *   node scripts/compress-media.mjs --dry-run
 *   node scripts/compress-media.mjs
 *   node scripts/compress-media.mjs --clips-only
 *   node scripts/compress-media.mjs --photos-only
 */
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ffmpeg = require('ffmpeg-static')
const sharp = (await import('sharp')).default

const args = new Set(process.argv.slice(2))
const dry = args.has('--dry-run')
const clipsOnly = args.has('--clips-only')
const photosOnly = args.has('--photos-only')
const doClips = !photosOnly
const doPhotos = !clipsOnly

function size(p) {
  return fs.statSync(p).size
}

function fmt(n) {
  return `${(n / (1024 * 1024)).toFixed(2)} MiB`
}

/** @type {{ path: string, before: number, after: number }[]} */
const results = []

function compressClip(src) {
  const tmp = src + '.tmp.mp4'
  const before = size(src)
  // Clips are already ~854x480 @ ~700kbps. CRF 35 + 64k AAC cuts ~1.5–2.5× without
  // upscaling. Skip replace when the new file is not at least 5% smaller.
  const r = spawnSync(
    ffmpeg,
    [
      '-y',
      '-i',
      src,
      '-vf',
      "scale='min(854,iw)':-2",
      '-c:v',
      'libx264',
      '-preset',
      'slow',
      '-crf',
      '35',
      '-c:a',
      'aac',
      '-b:a',
      '64k',
      '-movflags',
      '+faststart',
      tmp,
    ],
    { encoding: 'utf8' },
  )
  if (r.status !== 0) {
    fs.rmSync(tmp, { force: true })
    throw new Error(`ffmpeg failed on ${src}:\n${r.stderr?.slice(-800)}`)
  }
  const after = size(tmp)
  if (after >= before * 0.95) {
    // Not worth keeping a worse or tiny win
    fs.rmSync(tmp, { force: true })
    results.push({ path: path.relative(root, src), before, after: before })
    return
  }
  if (dry) {
    fs.rmSync(tmp, { force: true })
  } else {
    fs.renameSync(tmp, src)
  }
  results.push({ path: path.relative(root, src), before, after })
}

async function compressPhoto(src) {
  const before = size(src)
  const ext = path.extname(src).toLowerCase()
  const tmp = src + '.tmp' + ext
  let pipeline = sharp(src).rotate()
  const meta = await pipeline.metadata()
  if ((meta.width ?? 0) > 1600 || (meta.height ?? 0) > 1600) {
    pipeline = pipeline.resize({
      width: 1600,
      height: 1600,
      fit: 'inside',
      withoutEnlargement: true,
    })
  }
  if (ext === '.png') {
    await pipeline.png({ compressionLevel: 9 }).toFile(tmp)
  } else {
    await pipeline.jpeg({ quality: 72, mozjpeg: true }).toFile(tmp)
  }
  const after = size(tmp)
  if (after >= before * 0.95) {
    fs.rmSync(tmp, { force: true })
    results.push({ path: path.relative(root, src), before, after: before })
    return
  }
  if (dry) fs.rmSync(tmp, { force: true })
  else fs.renameSync(tmp, src)
  results.push({ path: path.relative(root, src), before, after })
}

async function main() {
  if (!ffmpeg || !fs.existsSync(ffmpeg)) {
    throw new Error('ffmpeg-static binary missing; npm rebuild ffmpeg-static')
  }
  const clipsDir = path.join(root, 'public/clips')
  const photosDir = path.join(root, 'public/event-photos')

  if (doClips) {
    for (const name of fs.readdirSync(clipsDir).filter((f) => f.endsWith('.mp4'))) {
      const p = path.join(clipsDir, name)
      process.stderr.write(`clip ${name}...\n`)
      compressClip(p)
    }
    // Poster JPGs
    for (const name of fs.readdirSync(clipsDir).filter((f) => f.endsWith('.jpg'))) {
      const p = path.join(clipsDir, name)
      process.stderr.write(`poster ${name}...\n`)
      await compressPhoto(p)
    }
  }
  if (doPhotos) {
    for (const name of fs.readdirSync(photosDir)) {
      if (!/\.(jpe?g|png)$/i.test(name)) continue
      const p = path.join(photosDir, name)
      process.stderr.write(`photo ${name}...\n`)
      await compressPhoto(p)
    }
  }

  const before = results.reduce((s, r) => s + r.before, 0)
  const after = results.reduce((s, r) => s + r.after, 0)
  const report = {
    dry,
    generatedAt: new Date().toISOString(),
    beforeBytes: before,
    afterBytes: after,
    ratio: before ? Number((before / after).toFixed(3)) : null,
    files: results.sort((a, b) => b.before - a.before),
  }
  fs.mkdirSync(path.join(root, '.audit'), { recursive: true })
  const out = path.join(root, '.audit', dry ? 'compress-dry-run.json' : 'compress-results.json')
  fs.writeFileSync(out, JSON.stringify(report, null, 2))
  console.log(dry ? 'DRY RUN' : 'WROTE FILES')
  console.log(`before ${fmt(before)} → after ${fmt(after)} (${report.ratio}x)`)
  console.log('report', path.relative(root, out))
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
