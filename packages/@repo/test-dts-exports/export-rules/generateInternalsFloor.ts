/**
 * Adds every name the internals entry and its subpaths export in this build to
 * `internals-floor.json`. Names already in the file stay. Build `sanity` first.
 */
import fs from 'node:fs'
import path from 'node:path'

import {internalsSurface, readBuiltPackage, REPO_ROOT} from './check'
import {FLOOR_PATH, growFloor} from './internalsFloor'

const file = path.join(REPO_ROOT, FLOOR_PATH)
const floor = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}
const grown = growFloor(floor, internalsSurface(readBuiltPackage()))
fs.writeFileSync(file, `${JSON.stringify(grown, null, 2)}\n`)
const names = Object.values(grown).reduce((total, entry) => total + Object.keys(entry).length, 0)
console.log(`${FLOOR_PATH} has ${names} names on ${Object.keys(grown).length} entries`)
