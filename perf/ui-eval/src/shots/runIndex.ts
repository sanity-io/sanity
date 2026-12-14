import fs from 'node:fs'
import path from 'node:path'

import {readJson} from '../util'

/**
 * Ids of the shots the latest capture into `shotsDir` produced, read from its `index.json`.
 * Captures never delete earlier files, so a rerun with fewer states leaves stale shot and axe
 * records beside the new ones; every reader filters by this set. Null when the folder has no
 * index, for corpora this harness did not write.
 */
export function readRunShotIds(shotsDir: string): Set<string> | null {
  const indexPath = path.join(shotsDir, 'index.json')
  if (!fs.existsSync(indexPath)) return null
  const index = readJson<{shots: {id: string}[]}>(indexPath)
  return new Set(index.shots.map((shot) => shot.id))
}
