const LETTERS = 'abcdefghijklmnopqrstuvwxyz'

// Alphabetic only: search may split a query mixing letters and digits into several tokens
export function uniqueSearchWord(): string {
  return Array.from({length: 10}, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join(
    '',
  )
}
