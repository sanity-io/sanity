const LETTERS = 'abcdefghijklmnopqrstuvwxyz'

/**
 * Returns a random, purely alphabetic word, so a search for it can only match documents seeded
 * by the current test: the dataset is shared with the other specs, with previous runs and with
 * earlier retries.
 *
 * Digits are left out because search tokenizes the query, and a word mixing letters and digits is
 * not guaranteed to survive as a single token.
 */
export function uniqueSearchWord(): string {
  return Array.from({length: 10}, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join(
    '',
  )
}
