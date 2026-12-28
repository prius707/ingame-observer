import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  initialPitchPos,
  nextPitchPos,
  parseSavedPitch,
  pitchWhenFlashBecomesPossible,
  type PitchMotionOpts,
} from '../src/sliderPos.ts'

test('accepts a whole-number position inside the pitch list', () => {
  assert.equal(parseSavedPitch('0', 5), 0)
  assert.equal(parseSavedPitch('4', 5), 4)
})

test('rejects fractional positions (used to crash the page)', () => {
  assert.equal(parseSavedPitch('1.5', 5), null)
  assert.equal(parseSavedPitch('0.0001', 5), null)
})

test('rejects out-of-range, empty and junk values', () => {
  for (const v of [null, '', ' ', '-1', '5', '99', 'abc', 'NaN', 'Infinity', '1e3']) {
    assert.equal(parseSavedPitch(v, 5), null, String(v))
  }
})

test('rejects hex, scientific, signed, and dotted numerals', () => {
  for (const v of ['0x2', '1e0', '+1', '1.', '2.0', '0b10', '0o2', '-0', '1e-0']) {
    assert.equal(parseSavedPitch(v, 13), null, v)
  }
  assert.equal(parseSavedPitch('01', 13), 1)
})

/** FX-01: every parse result is null or a valid index; every valid index round-trips. */
test('property: parseSavedPitch accepts only in-range integers', () => {
  for (let count = 1; count <= 12; count++) {
    for (let i = 0; i < count; i++) {
      assert.equal(parseSavedPitch(String(i), count), i)
      assert.equal(parseSavedPitch(` ${i} `, count), i)
    }
    const samples = [
      null,
      '',
      ' ',
      '1.5',
      '0.0',
      '-1',
      String(count),
      String(count + 3),
      'abc',
      'NaN',
      'Infinity',
      '-Infinity',
      '1e2',
      '0x2',
      '1,0',
      '++1',
      '1.',
      '.5',
    ]
    for (const s of samples) {
      const r = parseSavedPitch(s, count)
      assert.ok(
        r === null || (Number.isInteger(r) && r >= 0 && r < count),
        `count=${count} saved=${String(s)} => ${String(r)}`,
      )
    }
  }
})

const FLASH_OFF: PitchMotionOpts = { reduceMotion: true, narrow: false }
const FLASH_ON: PitchMotionOpts = { reduceMotion: false, narrow: false }
const NARROW: PitchMotionOpts = { reduceMotion: false, narrow: true }

/** FX-02: entering max under flash-on always comes from max-1. */
test('property: nextPitchPos never skips the photosensitivity warning', () => {
  for (let max = 2; max <= 8; max++) {
    for (let prev = 0; prev <= max; prev++) {
      for (let req = -2; req <= max + 2; req++) {
        const next = nextPitchPos(prev, req, max, FLASH_ON)
        assert.ok(next >= 0 && next <= max, `clamp ${prev}->${req}`)
        if (next === max && prev !== max) {
          assert.equal(
            prev,
            max - 1,
            `flash jump from ${prev} to max=${max} via ${req}`,
          )
        }
        const off = nextPitchPos(prev, req, max, FLASH_OFF)
        const narrow = nextPitchPos(prev, req, max, NARROW)
        assert.equal(off, Math.max(0, Math.min(req, max)))
        assert.equal(narrow, Math.max(0, Math.min(req, max)))
      }
    }
  }
})

test('property: initialPitchPos cannot cold-start on the flash step', () => {
  for (let count = 3; count <= 8; count++) {
    const max = count - 1
    for (let fallback = 0; fallback < count; fallback++) {
      const restored = initialPitchPos(String(max), count, FLASH_ON, fallback)
      assert.notEqual(
        restored,
        max,
        `restore max with flash-on from fallback ${fallback}`,
      )
      assert.equal(restored, max - 1)
      assert.equal(
        initialPitchPos(String(max), count, FLASH_OFF, fallback),
        max,
      )
      assert.equal(initialPitchPos(String(max), count, NARROW, fallback), max)
      assert.equal(
        initialPitchPos('nope', count, FLASH_ON, fallback),
        fallback,
      )
    }
  }
})

/** FX-02: widening or re-enabling motion on max must show the warning first. */
test('property: pitchWhenFlashBecomesPossible drops max to the warning step', () => {
  for (let max = 1; max <= 8; max++) {
    for (let pos = 0; pos <= max; pos++) {
      assert.equal(
        pitchWhenFlashBecomesPossible(pos, max, false, true),
        pos === max ? max - 1 : pos,
      )
      assert.equal(pitchWhenFlashBecomesPossible(pos, max, true, true), pos)
      assert.equal(pitchWhenFlashBecomesPossible(pos, max, true, false), pos)
      assert.equal(pitchWhenFlashBecomesPossible(pos, max, false, false), pos)
    }
  }
})
