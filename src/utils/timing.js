/**
 * Crossfade durations between consecutive clips (SIGNBRIDGE_CONTEXT.md #6).
 * Fingerspelling uses tighter, faster transitions than full signs -- its
 * own rhythm, not the word-clip transition timing.
 */
export const CROSSFADE_MS = {
  letter: 100,
  default: 200,
}

export function getCrossfadeMs(clipType) {
  return clipType === 'letter' ? CROSSFADE_MS.letter : CROSSFADE_MS.default
}
