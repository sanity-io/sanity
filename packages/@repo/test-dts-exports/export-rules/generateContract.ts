/**
 * Freezes the shared internals into `internals-contract.json`: every name the internals entry and
 * its subpaths export in this build, with its path and its kind at runtime. Run it on the v6
 * branch for the last v6 release, then commit the file unchanged on both branches. Build `sanity`
 * first.
 */
import fs from 'node:fs'
import path from 'node:path'

import {internalsSurface, readBuiltPackage, REPO_ROOT} from './check'
import {CONTRACT_PATH, toContract} from './contract'
import {MAJOR} from './entries'

if (MAJOR !== 'v6') {
  throw new Error(
    `The internals contract is frozen from the v6 release. Generate it on the v6 branch and copy ${CONTRACT_PATH} here unchanged.`,
  )
}
const contract = toContract(internalsSurface(readBuiltPackage()))
fs.writeFileSync(path.join(REPO_ROOT, CONTRACT_PATH), `${JSON.stringify(contract, null, 2)}\n`)
const names = Object.values(contract).reduce((total, entry) => total + Object.keys(entry).length, 0)
console.log(`Wrote ${names} names on ${Object.keys(contract).length} entries to ${CONTRACT_PATH}`)
console.log(
  'Set CONTRACT_FROZEN to true in export-rules/entries.ts in the same commit, and copy the file and the flag to the other branch.',
)
