import { describe, it, expect, beforeEach } from 'vitest'
import { resolveSentence, wordExists, getNeedsRecordingLog, clearNeedsRecordingLog } from '../resolver'

beforeEach(() => {
  clearNeedsRecordingLog()
})

describe('sentence tier', () => {
  it('matches a full recorded sentence exactly, even though its words also exist individually', () => {
    const queue = resolveSentence('Hello my name is Israel')
    expect(queue).toHaveLength(1)
    expect(queue[0]).toMatchObject({ type: 'sentence', id: 'sentence_hellomyname' })
  })

  it('is case- and punctuation-insensitive', () => {
    const queue = resolveSentence('HELLO, MY NAME IS ISRAEL!')
    expect(queue).toHaveLength(1)
    expect(queue[0].id).toBe('sentence_hellomyname')
  })
})

describe('phrase tier', () => {
  it('matches a multi-word phrase as one clip instead of stitching individual words', () => {
    const queue = resolveSentence('thank you')
    expect(queue).toHaveLength(1)
    expect(queue[0]).toMatchObject({ type: 'phrase', id: 'phrase_thankyou' })
  })

  it('matches the longest phrase variant available', () => {
    const queue = resolveSentence('thanks a lot')
    expect(queue).toHaveLength(1)
    expect(queue[0].id).toBe('phrase_thankyou')
  })

  it('falls through to word-by-word when no phrase matches', () => {
    const queue = resolveSentence('good friend')
    expect(queue.map(c => c.id)).toEqual(['word_good', 'word_friend'])
  })
})

describe('word tier', () => {
  it('resolves known words and drops the copula as a grammatical no-op, not a missing sign', () => {
    const queue = resolveSentence('I am happy')
    expect(queue.map(c => c.id)).toEqual(['word_i', 'word_happy'])
    expect(getNeedsRecordingLog()).toEqual([])
  })

  it('expands contractions before resolution', () => {
    const withContraction = resolveSentence("I'm happy")
    const expanded = resolveSentence('I am happy')
    expect(withContraction.map(c => c.id)).toEqual(expanded.map(c => c.id))
  })

  it('matches inflected forms via the lemmatizer heuristic', () => {
    const queue = resolveSentence('friends')
    expect(queue).toHaveLength(1)
    expect(queue[0].id).toBe('word_friend')
  })

  it('resolves digit and spelled-out number tokens via the number bank, not fingerspelling', () => {
    const digit = resolveSentence('5')
    const spelled = resolveSentence('five')
    expect(digit[0]).toMatchObject({ type: 'number', id: 'number_5' })
    expect(spelled[0]).toMatchObject({ type: 'number', id: 'number_5' })
  })
})

describe('fingerspell fallback', () => {
  it('spells out a word with no recorded sign, letter by letter', () => {
    const queue = resolveSentence('xylophone')
    expect(queue).toHaveLength('xylophone'.length)
    expect(queue.every(c => c.type === 'letter')).toBe(true)
    expect(queue.every(c => c.parentWord === 'xylophone')).toBe(true)
    expect(queue.map(c => c.label).join('')).toBe('XYLOPHONE')
  })

  it('logs fingerspell-triggered words to the needs-recording backlog', () => {
    resolveSentence('xylophone quokka')
    expect(getNeedsRecordingLog().sort()).toEqual(['quokka', 'xylophone'])
  })

  it('does not log stop-word drops or resolved words as needing recording', () => {
    resolveSentence('I am happy')
    expect(getNeedsRecordingLog()).toEqual([])
  })
})

describe('unresolvable input', () => {
  it('returns an empty queue for empty input', () => {
    expect(resolveSentence('')).toEqual([])
    expect(resolveSentence('   ')).toEqual([])
  })

  it('returns an empty queue when input is only punctuation', () => {
    expect(resolveSentence('!!!')).toEqual([])
  })
})

describe('wordExists', () => {
  it('is true for words in the bank (including via lemmatization)', () => {
    expect(wordExists('happy')).toBe(true)
    expect(wordExists('friends')).toBe(true)
  })

  it('is false for words that would fall back to fingerspelling', () => {
    expect(wordExists('xylophone')).toBe(false)
  })
})
