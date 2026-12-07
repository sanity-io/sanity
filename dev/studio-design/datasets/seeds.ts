// One entry per dataset the studio owns. Each is copied from a source dataset that exists today.
// The seed is idempotent: it writes with createOrReplace under the same ids, so running it twice
// gives the same dataset. Nothing here runs on import.

export interface SeedPlan {
  /** The dataset the studio will own. */
  dataset: string
  business: string
  /** Where the documents come from today. */
  source: string
  /** Document types to copy, in order (referenced types first). */
  types: string[]
  /** Copy the variant definitions (`_.variants.*`) too. */
  variants: boolean
}

export const SEEDS: SeedPlan[] = [
  {
    dataset: 'ds-nordic-books',
    business: 'Nordic Books, a publisher',
    source: 'variants-2-0',
    types: ['place', 'author', 'publisher', 'series', 'book', 'bookLive'],
    variants: true,
  },
  {
    dataset: 'ds-northfold',
    business: 'Northfold, an outdoor retailer',
    source: 'frame-northfold',
    types: [],
    variants: true,
  },
  {
    dataset: 'ds-sanetti',
    business: 'Sanetti, a cycling brand at real scale',
    source: 'frame-sanetti',
    types: [],
    variants: true,
  },
]
