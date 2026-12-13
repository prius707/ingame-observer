/**
 * Read the slider position saved in sessionStorage. Only a whole number that
 * indexes a real pitch is accepted: a value like "1.5" used to pass the range
 * check, PITCHES[1.5] was undefined, and the page crashed to a blank screen.
 */
export function parseSavedPitch(saved: string | null, count: number): number | null {
  if (saved == null || saved.trim() === '') return null
  const n = Number(saved)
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

/** sessionStorage key for the home slider (named on /privacy — keep in sync). */
export const SLIDER_STORAGE_KEY = 'priusSliderPos'

/** Screen-reader / readout label for a slider position. */
export function pitchLabel(pos: number, max: number): string {
  if (max > 0 && pos >= max) return 'Maximum hard sell'
  if (pos < max * 0.33) return 'Soft sell'
  if (pos < max * 0.66) return 'Balanced'
  return 'Hard sell'
}

/**
 * Type size multiplier for a pitch: short pitches render big, long ones small,
 * so every step fills a similar block. `weight` is the rough length in PITCHES.
 */
export function pitchScale(weight: number): number {
  if (!Number.isFinite(weight) || weight <= 0) return 1
  return Math.min(1.7, Math.max(0.78, Math.sqrt(220 / weight)))
}
