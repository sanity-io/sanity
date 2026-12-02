import {type EntryDeclarations, type Major} from './engine'

/** The major this branch releases. The tests of the other major's rules skip themselves on it. */
export const MAJOR: Major = 'v7'

/**
 * The git refs of this major's branch and the other major's, read through git for the rules that
 * compare them. When v7 ships and the branches are renamed, this is the line that changes.
 */
export const BRANCH_REFS = {own: 'origin/next-major', other: 'origin/main'} as const

/**
 * Every entry of `packages/sanity/package.json#exports` on this branch, declared `public` or
 * `internal`. A new entry fails `test/export-rules.test.ts` until it is listed here, with the
 * class `engine.ts` gives it.
 */
export const ENTRY_DECLARATIONS: EntryDeclarations = {
  'sanity': 'public',
  'sanity/_dangerously_use_private_internals_that_do_not_follow_semver': 'internal',
  'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/1': 'internal',
  'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/2': 'internal',
  'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli': 'internal',
  'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/diff': 'internal',
  'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/hooks': 'internal',
  'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/router': 'internal',
  'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure': 'internal',
  'sanity/_internal': 'internal',
  'sanity/_singletons': 'internal',
  'sanity/_unstable-embedded': 'internal',
  'sanity/cli': 'internal',
  'sanity/dashboard': 'public',
  'sanity/i18n': 'public',
  'sanity/media-library': 'public',
  'sanity/media-library-island-runtime': 'public',
  'sanity/migrate': 'public',
  'sanity/presentation': 'public',
  'sanity/router': 'public',
  'sanity/structure': 'public',
}
