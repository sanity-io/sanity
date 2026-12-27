import {namesEntry} from '../export-rules/v6'

/**
 * The deprecation text for a v6 public export: v7's tombstone message, turned into what a v6 user
 * should do now. `movedTo` holds the entries where v7 exports the same declaration (`movedTo` in
 * `export-rules/v6.ts`); without one, the name is removed, even when another entry exports a
 * homonym, unless its tombstone moved it to another package. A tombstone that starts with
 * "Renamed in v7." keeps its own words after "Studio v7 renames this.".
 */
export function deprecationText(message: string | undefined, movedTo: readonly string[]): string {
  if (movedTo.length > 0) {
    const moved = message && /^Moved to `([^`]+)`\.\s*([\s\S]*)$/.exec(message)
    if (moved && movedTo.some((entry) => namesEntry(`\`${moved[1]}\``, entry))) {
      const [, target, rest] = moved
      const how = rest.startsWith('Import')
        ? rest
        : `Import it from there, which works on v6 and v7.${rest ? ` ${rest}` : ''}`
      return `Studio v7 moves this to \`${target}\`. ${how}`
    }
    return `Studio v7 moves this to \`${movedTo[0]}\`. Import it from there, which works on v6 and v7.`
  }
  const toPackage = message && /^Moved to `((?!sanity(?:\/|`))[^`]+)`\.\s*([\s\S]*)$/.exec(message)
  if (toPackage) {
    const [, target, rest] = toPackage
    return `Studio v7 moves this to \`${target}\`.${rest ? ` ${rest}` : ''}`
  }
  const removed = message && /^Removed in v7([.:])\s*([\s\S]*)$/.exec(message)
  if (removed) {
    const rest = removed[2]!.replace(
      /^This (?:type )?was `@internal` and is no longer exported\./,
      'It is `@internal` and has no replacement.',
    )
    return `Studio v7 removes this${removed[1] === ':' ? ':' : '.'}${rest ? ` ${rest}` : ''}`
  }
  const renamed = message && /^Renamed in v7\.\s*([\s\S]*)$/.exec(message)
  if (renamed) {
    return `Studio v7 renames this.${renamed[1] ? ` ${renamed[1]}` : ''}`
  }
  return 'Studio v7 removes this.'
}
