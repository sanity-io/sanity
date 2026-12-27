import browserslist from 'browserslist'

/**
 * Vite `build.target` for the `baseline …` query of a `browserslist` field: the oldest version of
 * each browser, e.g. `chrome130`. Vite rejects the query itself ("Invalid target").
 */
export function viteBuildTarget(queries: readonly string[]): string[] {
  const oldest = new Map<string, string>()
  const baseline = browserslist(queries.find((query) => query.startsWith('baseline ')))
  for (const [name, version] of baseline.map((entry) => entry.split(' '))) {
    const engine = name === 'ios_saf' ? 'ios' : name
    if (['chrome', 'edge', 'firefox', 'safari', 'ios'].includes(engine)) {
      oldest.set(engine, version.split('-')[0])
    }
  }
  return [...oldest].map(([engine, version]) => `${engine}${version}`)
}
