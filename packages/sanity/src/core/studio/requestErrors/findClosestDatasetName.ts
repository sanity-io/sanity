import {closestMatch} from 'leven'

/**
 * The dataset name most similar to `name`, or `undefined` when none is close
 * enough to be a likely typo or abbreviation of it.
 *
 * @internal
 */
export function findClosestDatasetName(name: string, candidates: string[]): string | undefined {
  const maxDistance = Math.max(1, Math.floor(name.length / 3))
  // `prod` is far from `production` in edits, but clearly meant as it
  const abbreviations = candidates.filter(
    (candidate) =>
      Math.min(name.length, candidate.length) >= 3 &&
      (candidate.startsWith(name) || name.startsWith(candidate)),
  )
  return closestMatch(name, candidates, {maxDistance}) ?? closestMatch(name, abbreviations)
}
