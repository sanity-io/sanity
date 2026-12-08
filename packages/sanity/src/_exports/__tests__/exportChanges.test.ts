import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {dirname, join} from 'node:path'

import {expect, test} from 'vitest'

type ExportChanges = Record<
  string,
  Record<string, {movedTo: string; name?: string} | {removed: string}>
>

const sanityDir = dirname(createRequire(import.meta.url).resolve('sanity/package.json'))
const published = JSON.parse(
  readFileSync(join(sanityDir, 'lib/export-changes.json'), 'utf8'),
) as ExportChanges

test('the build publishes the export changes list as `lib/export-changes.json`', () => {
  expect(published).toEqual(
    JSON.parse(readFileSync(join(sanityDir, 'src/_exports/exportChanges.json'), 'utf8')),
  )
})

test(
  'every export it lists as moved is exported at runtime where it moved to',
  {timeout: 60_000},
  async () => {
    const moves = Object.entries(published).flatMap(([from, names]) =>
      Object.entries(names).flatMap(([name, change]) =>
        'movedTo' in change ? [{from, name: change.name ?? name, to: change.movedTo}] : [],
      ),
    )
    const modules = new Map(
      await Promise.all(
        [...new Set(moves.map(({to}) => to))].map(
          async (to): Promise<[string, Record<string, unknown>]> => [
            to,
            await import(/* @vite-ignore */ to),
          ],
        ),
      ),
    )
    expect(
      moves
        .filter(({name, to}) => modules.get(to)?.[name] === undefined)
        .map(({from, name, to}) => `${from} ${name} -> ${to}`),
    ).toEqual([])
  },
)
