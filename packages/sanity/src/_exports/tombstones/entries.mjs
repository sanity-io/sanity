import {readFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))

export const PACKAGE_DIR = join(here, '../../..')

export const MANIFEST_PATH = join(here, 'manifest.json')

export const BEGIN = '// <tombstones>'
export const END = '// </tombstones>'

/**
 * `removed` says when and why the code behind a removed export was deleted; `generate.mjs` writes
 * it as a comment above the tombstone. A removal (a message that does not start with "Moved to")
 * also has a `reason` and the number of the pull request that removed it, `pr`, which the
 * v6 to v7 export changes report renders as a link, so the message stays plain words.
 *
 * @typedef {'code-deleted' | 'renamed' | 'superseded' | 'internal-only'} RemovalReason
 * @typedef {{name: string, kind: 'value' | 'type', message: string, removed?: string, reason?: RemovalReason, pr?: number}} Tombstone
 */
/**
 * A removal from an entry that never gets tombstones (`sanity/_singletons`,
 * `sanity/_unstable-embedded`), recorded only for the export changes report.
 *
 * @typedef {{name: string, kind: 'value' | 'type', reason: RemovalReason, message: string, pr?: number}} Removal
 */
/** @typedef {{name: string, valueFrom: string}} TypeOnlyExport */
/**
 * `movedToPackages`: packages that took over runtime helpers `sanity` used to export. A value
 * tombstone whose name one of them exports at runtime points there, checked in this order.
 * `sanity` and `@repo/test-dts-exports` depend on each.
 *
 * @typedef {{removedEntries: string[], movedToPackages: string[], tombstones: Record<string, Tombstone[]>, removals?: Record<string, Removal[]>, typeOnly?: Record<string, TypeOnlyExport[]>}} Manifest
 */

/** @returns {Manifest} */
export function readManifest() {
  return JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'))
}

/**
 * The barrel source and the built `.d.ts` of every entry the manifest has tombstones for, from
 * the package's `exports` map.
 *
 * @returns {{entry: string, source: string, dts: string, tombstones: Tombstone[]}[]}
 */
export function listTombstoneTargets() {
  const {exports} = JSON.parse(readFileSync(join(PACKAGE_DIR, 'package.json'), 'utf8'))
  const manifest = readManifest()
  return Object.entries(manifest.tombstones).map(([entry, tombstones]) => {
    const target = exports[entry]
    if (!target?.monorepo || !target.default) {
      throw new Error(
        `tombstones/manifest.json lists "${entry}", which package.json does not export`,
      )
    }
    return {
      entry,
      source: join(PACKAGE_DIR, target.monorepo),
      dts: join(PACKAGE_DIR, target.default.replace(/\.(m|c)?js$/, '.d.ts')),
      tombstones,
    }
  })
}
