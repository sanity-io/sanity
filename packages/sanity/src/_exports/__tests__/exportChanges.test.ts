import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {dirname, join} from 'node:path'

import {expect, test} from 'vitest'

type Kind = 'runtime' | 'type' | 'unknown'
type ExportChange =
  | {movedTo: string; name?: string; kind: Kind; v6Since?: string}
  | {removed: string; kind: Kind}

const sanityDir = dirname(createRequire(import.meta.url).resolve('sanity/package.json'))
const published = JSON.parse(
  readFileSync(join(sanityDir, 'lib/export-changes.json'), 'utf8'),
) as Record<string, unknown>
const entries = Object.entries(published).filter(([key]) => !key.startsWith('$')) as [
  string,
  Record<string, ExportChange>,
][]
const internal = published['$internal'] as Record<string, Record<string, {kind: Kind}>>

test('the build publishes the export changes list as `lib/export-changes.json`', () => {
  expect(published).toEqual(
    JSON.parse(readFileSync(join(sanityDir, 'src/_exports/exportChanges.json'), 'utf8')),
  )
})

test(
  'every runtime export it lists as moved or made internal is exported at runtime there',
  {timeout: 60_000},
  async () => {
    const exported = [
      ...entries.flatMap(([from, names]) =>
        Object.entries(names).flatMap(([name, change]) =>
          'movedTo' in change && change.kind === 'runtime'
            ? [{from, name: change.name ?? name, at: change.movedTo}]
            : [],
        ),
      ),
      ...Object.entries(internal).flatMap(([from, names]) =>
        Object.entries(names).flatMap(([name, {kind}]) =>
          kind === 'runtime' ? [{from, name, at: from}] : [],
        ),
      ),
    ]
    const modules = new Map(
      await Promise.all(
        [...new Set(exported.map(({at}) => at))].map(
          async (at): Promise<[string, Record<string, unknown>]> => [
            at,
            await import(/* @vite-ignore */ at),
          ],
        ),
      ),
    )
    expect(
      exported
        .filter(({name, at}) => modules.get(at)?.[name] === undefined)
        .map(({from, name, at}) => `${from} ${name} -> ${at}`),
    ).toEqual([])
  },
)
