/**
 * Read the slider position saved in sessionStorage. Only a whole number that
 * indexes a real pitch is accepted: a value like "1.5" used to pass the range
 * check, PITCHES[1.5] was undefined, and the page crashed to a blank screen.
 */
export function parseSavedPitch(saved: string | null, count: number): number | null {
  if (saved == null) return null
  const trimmed = saved.trim()
  // Decimal digits only. Number() would accept "0x2", "1e0", "+1", and "1.",
  // which sessionStorage never writes and which can skip intended pitch steps.
  if (!/^\d+$/.test(trimmed)) return null
  const n = Number(trimmed)
  if (!Number.isInteger(n) || n < 0 || n >= count) return null
  return n
}

export type PitchMotionOpts = {
  reduceMotion: boolean
  narrow: boolean
}

/**
 * Next slider index after a user request. When motion is allowed on a wide
 * screen, a jump that would enter the flashing max step from below max-1 stops
 * at max-1 so the photosensitivity warning is shown first.
 */
export function nextPitchPos(
  prev: number,
  requested: number,
  max: number,
  opts: PitchMotionOpts,
): number {
  const clamped = Math.max(0, Math.min(requested, max))
  if (
    clamped === max &&
    prev < max - 1 &&
    !opts.reduceMotion &&
    !opts.narrow
  ) {
    return max - 1
  }
  return clamped
}

/**
 * Restore a saved pitch for first paint. When flash mode is possible, never
 * cold-start on max: land on the warning step (max-1) instead (FX-02).
 */
export function initialPitchPos(
  saved: string | null,
  count: number,
  opts: PitchMotionOpts,
  fallback: number,
): number {
  const parsed = parseSavedPitch(saved, count)
  if (parsed == null) return fallback
  const max = count - 1
  if (parsed === max && !opts.reduceMotion && !opts.narrow) {
    return max - 1
  }
  return parsed
}

/**
 * If the viewport or motion preference changes so flashing becomes possible
 * while the slider is already on max, drop to the warning step first.
 * Narrow screens and reduced-motion can sit on max with no flash; widening
 * or turning motion back on must not start the invert without a warning.
 */
export function pitchWhenFlashBecomesPossible(
  pos: number,
  max: number,
  wasFlashPossible: boolean,
  flashPossible: boolean,
): number {
  if (!wasFlashPossible && flashPossible && pos === max && max >= 1) {
    return max - 1
  }
  return pos
}
