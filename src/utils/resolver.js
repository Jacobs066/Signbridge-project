import wordsBank from '../data/words.json'
import phrasesBank from '../data/phrases.json'
import sentencesBank from '../data/sentences.json'
import lettersBank from '../data/letters.json'
import numbersBank from '../data/numbers.json'
import { normalize, tokenizeNormalized, lemmatize, STOP_WORDS } from './textProcessor'

/**
 * Resolution cascade, highest to lowest priority (SIGNBRIDGE_CONTEXT.md #1):
 *   1. Exact full-sentence match
 *   2. Phrase/chunk match (longest match first)
 *   3. Word-by-word lookup (normalized + lemmatized)
 *   4. Fingerspelling fallback, letter by letter
 *
 * Every queue item: { type, id, label, gloss, src, status, duration_ms, parentWord? }
 * `type` is one of 'sentence' | 'phrase' | 'word' | 'number' | 'letter'.
 */

function toQueueItem(entry, parentWord) {
  const item = {
    type: entry.type,
    id: entry.id,
    label: entry.gloss,
    gloss: entry.gloss,
    src: entry.filepath,
    status: entry.status,
    duration_ms: entry.duration_ms,
  }
  if (parentWord) item.parentWord = parentWord
  return item
}

// --- Build lookup indexes once at module load -------------------------------

function indexByVariant(entries) {
  const index = new Map()
  entries.forEach(entry => {
    entry.english_variants.forEach(variant => {
      index.set(variant, entry)
    })
  })
  return index
}

// Word index also keys on the lemma of each variant so inflected forms
// ("running") resolve to the same recorded base sign ("run") without
// needing every inflection hand-listed in the bank.
function indexWordsWithLemmas(entries) {
  const index = new Map()
  entries.forEach(entry => {
    entry.english_variants.forEach(variant => {
      index.set(variant, entry)
      const lemma = lemmatize(variant)
      if (!index.has(lemma)) index.set(lemma, entry)
    })
  })
  return index
}

const sentenceIndex = indexByVariant(sentencesBank.entries)
const phraseIndex = indexByVariant(phrasesBank.entries)
const wordIndex = indexWordsWithLemmas(wordsBank.entries)
const numberIndex = indexByVariant(numbersBank.entries)
const letterIndex = indexByVariant(lettersBank.entries)

const maxPhraseTokenLength = phrasesBank.entries.reduce(
  (max, entry) => Math.max(max, ...entry.english_variants.map(v => v.split(' ').length)),
  1
)

// --- Needs-recording backlog -------------------------------------------------
// Session-scoped log of every word that fell through to fingerspelling --
// the prioritized "what to record next" list called for in the PRD.
const needsRecordingLog = new Set()

export function getNeedsRecordingLog() {
  return [...needsRecordingLog]
}

export function clearNeedsRecordingLog() {
  needsRecordingLog.clear()
}

// --- Fingerspelling -----------------------------------------------------------

function fingerspell(word, queue) {
  needsRecordingLog.add(word)
  ;[...word].forEach(char => {
    const entry = letterIndex.get(char)
    if (entry) queue.push(toQueueItem(entry, word))
  })
}

// --- Word/number tier ---------------------------------------------------------

function resolveToken(token, queue) {
  if (/^[0-9]+$/.test(token) || numberIndex.has(token)) {
    const entry = numberIndex.get(token)
    if (entry) {
      queue.push(toQueueItem(entry))
      return
    }
  }

  if (STOP_WORDS.has(token)) return // dropped intentionally, not a missing sign

  const entry = wordIndex.get(token) ?? wordIndex.get(lemmatize(token))
  if (entry) {
    queue.push(toQueueItem(entry))
    return
  }

  fingerspell(token, queue)
}

// --- Phrase tier (greedy, longest match first) --------------------------------

function resolvePhraseAndWordTiers(tokens, queue) {
  let i = 0
  while (i < tokens.length) {
    let matched = false

    for (let len = Math.min(maxPhraseTokenLength, tokens.length - i); len >= 2; len--) {
      const window = tokens.slice(i, i + len).join(' ')
      const entry = phraseIndex.get(window)
      if (entry) {
        queue.push(toQueueItem(entry))
        i += len
        matched = true
        break
      }
    }

    if (!matched) {
      resolveToken(tokens[i], queue)
      i += 1
    }
  }
}

// --- Public API -----------------------------------------------------------

/** Resolves a sentence into an ordered queue of clip descriptors. */
export function resolveSentence(sentence) {
  const normalized = normalize(sentence)
  if (!normalized) return []

  const sentenceEntry = sentenceIndex.get(normalized)
  if (sentenceEntry) return [toQueueItem(sentenceEntry)]

  const queue = []
  resolvePhraseAndWordTiers(tokenizeNormalized(normalized), queue)
  return queue
}

/** Returns true if a word resolves to a recorded/pending sign (not fingerspelled). */
export function wordExists(word) {
  const normalized = normalize(word)
  return wordIndex.has(normalized) || wordIndex.has(lemmatize(normalized)) || numberIndex.has(normalized)
}
