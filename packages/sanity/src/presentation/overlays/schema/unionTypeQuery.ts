/**
 * Builds the GROQ projection entry that resolves the `_type` of the array item at `path`.
 *
 * Each keyed segment (`[_key=="…"]`) is a filter, so it yields an array. Without `[0]` after
 * every keyed segment, a nested path such as `sections[_key=="a"].columns[_key=="b"]` resolves
 * to `["textBlock"]` instead of `"textBlock"`, the result is dropped as unresolved, and the item
 * shows "Unknown type" in the Visual Editing overlay.
 *
 * @internal
 */
export function getUnionTypeProjection(path: string, index: number): string {
  // Double- and single-quoted keys are matched separately, so a key may contain the other quote.
  const firstItemPath = path.replace(/(\[_key==(?:"[^"]*"|'[^']*')\])(?=\.)/g, '$1[0]')
  return `"${index}": ${firstItemPath}[0]._type`
}
