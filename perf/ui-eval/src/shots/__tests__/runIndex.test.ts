import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import {afterEach, describe, expect, test} from 'vitest'

import {readRunShotIds} from '../runIndex'

const dirs: string[] = []

function tempDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-eval-run-index-'))
  dirs.push(dir)
  return dir
}

afterEach(() => {
  for (const dir of dirs.splice(0)) fs.rmSync(dir, {recursive: true, force: true})
})

describe('readRunShotIds', () => {
  test('lists only the shots of the latest capture', () => {
    const dir = tempDir()
    fs.writeFileSync(path.join(dir, 'stale.json'), '{}')
    fs.writeFileSync(path.join(dir, 'index.json'), JSON.stringify({shots: [{id: 'a'}, {id: 'b'}]}))
    expect(readRunShotIds(dir)).toEqual(new Set(['a', 'b']))
  })

  test('is null for a folder without an index', () => {
    expect(readRunShotIds(tempDir())).toBeNull()
  })
})
