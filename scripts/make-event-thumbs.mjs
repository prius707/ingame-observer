#!/usr/bin/env node
// Build grid thumbnails for event stills: public/event-photos/<name>.<ext>
// -> public/event-thumbs/<name>.webp (720px wide max, never upscaled).
// Re-run after adding or replacing a still. Removes thumbs whose source is gone.
// Usage: node scripts/make-event-thumbs.mjs [--force]
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SRC = path.join(ROOT, 'public/event-photos')
const OUT = path.join(ROOT, 'public/event-thumbs')
const WIDTH = 720
const QUALITY = 70
const force = process.argv.includes('--force')

fs.mkdirSync(OUT, { recursive: true })

const sources = fs
  .readdirSync(SRC)
  .filter((f) => !f.startsWith('.') && /\.(jpe?g|png|webp)$/i.test(f))

const wanted = new Set()
let made = 0
let bytesIn = 0
let bytesOut = 0
for (const file of sources) {
  const name = `${file.replace(/\.[a-z0-9]+$/i, '')}.webp`
  wanted.add(name)
  const src = path.join(SRC, file)
  const dest = path.join(OUT, name)
  const srcStat = fs.statSync(src)
  bytesIn += srcStat.size
  if (
    !force &&
    fs.existsSync(dest) &&
    fs.statSync(dest).mtimeMs >= srcStat.mtimeMs
  ) {
    bytesOut += fs.statSync(dest).size
    continue
  }
  await sharp(src)
    .rotate()
    .resize({ width: WIDTH, withoutEnlargement: true })
    .webp({ quality: QUALITY, effort: 6 })
    .toFile(dest)
  bytesOut += fs.statSync(dest).size
  made++
}

let removed = 0
for (const file of fs.readdirSync(OUT)) {
  if (file.startsWith('.')) continue
  if (!wanted.has(file)) {
    fs.rmSync(path.join(OUT, file))
    removed++
  }
}

const kb = (n) => `${Math.round(n / 1024)} KB`
console.log(
  `event thumbs: ${sources.length} sources, ${made} written, ${removed} removed · ${kb(bytesIn)} stills -> ${kb(bytesOut)} thumbs`,
)
