/**
 * Text normalization for the resolution pipeline: contraction expansion,
 * lowercase/punctuation stripping, and a lightweight lemmatization heuristic.
 *
 * This is NOT full NLP -- it's a small suffix-stripping stemmer plus a
 * curated irregular-form map, sized to what the word bank actually needs.
 * Per SIGNBRIDGE_CONTEXT.md #4, it exists to make English inflections
 * ("running"/"ran") match a single recorded base sign, not to solve
 * lemmatization in general.
 */

const CONTRACTIONS = {
  "don't": 'do not', "doesn't": 'does not', "didn't": 'did not',
  "can't": 'cannot', "won't": 'will not', "wouldn't": 'would not',
  "shouldn't": 'should not', "couldn't": 'could not',
  "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not', "weren't": 'were not',
  "i'm": 'i am', "you're": 'you are', "he's": 'he is', "she's": 'she is',
  "it's": 'it is', "we're": 'we are', "they're": 'they are',
  "i've": 'i have', "you've": 'you have', "we've": 'we have', "they've": 'they have',
  "i'll": 'i will', "you'll": 'you will', "he'll": 'he will', "she'll": 'she will',
  "we'll": 'we will', "they'll": 'they will',
  "i'd": 'i would', "you'd": 'you would', "he'd": 'he would', "she'd": 'she would',
  "we'd": 'we would', "they'd": 'they would',
  "that's": 'that is', "what's": 'what is', "who's": 'who is',
  "let's": 'let us', "there's": 'there is',
};

// Dropped only in the word-by-word fallback tier -- ASL has no direct
// equivalent for the English copula/articles. Sentence and phrase bank
// matches use the raw normalized string, so this never touches those tiers.
export const STOP_WORDS = new Set([
  'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'a', 'an', 'the',
]);

const IRREGULAR_LEMMAS = {
  am: 'be', is: 'be', are: 'be', was: 'be', were: 'be', been: 'be',
  ran: 'run', went: 'go', had: 'have', has: 'have', did: 'do',
};

/** Expands known contractions before punctuation stripping removes the apostrophe. */
export function expandContractions(sentence) {
  let result = sentence;
  for (const [contraction, expansion] of Object.entries(CONTRACTIONS)) {
    result = result.replace(new RegExp(`\\b${contraction}\\b`, 'gi'), expansion);
  }
  return result;
}

/** Lowercase, expand contractions, strip punctuation, collapse whitespace. */
export function normalize(sentence) {
  if (!sentence || typeof sentence !== 'string') return '';
  const lowered = sentence.toLowerCase();
  const expanded = expandContractions(lowered);
  return expanded
    .replace(/[^a-z0-9\s]/g, '')
    .trim()
    .replace(/\s+/g, ' ');
}

/** Splits a normalized sentence into tokens. */
export function tokenizeNormalized(normalized) {
  return normalized.split(' ').filter(Boolean);
}

/** Heuristic suffix-stripping stemmer with an irregular-form override map. */
export function lemmatize(word) {
  if (IRREGULAR_LEMMAS[word]) return IRREGULAR_LEMMAS[word];

  const undouble = (base) => {
    const last = base[base.length - 1];
    const secondLast = base[base.length - 2];
    if (base.length >= 2 && last === secondLast && !'aeiou'.includes(last)) {
      return base.slice(0, -1);
    }
    return base;
  };

  if (word.endsWith('ies') && word.length > 4) return word.slice(0, -3) + 'y';
  if (word.endsWith('ing') && word.length > 5) return undouble(word.slice(0, -3));
  if (word.endsWith('ed') && word.length > 4) return undouble(word.slice(0, -2));
  if (word.endsWith('es') && word.length > 4) return word.slice(0, -2);
  if (word.endsWith('s') && !word.endsWith('ss') && word.length > 3) return word.slice(0, -1);

  return word;
}
