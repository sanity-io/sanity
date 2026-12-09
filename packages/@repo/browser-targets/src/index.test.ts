import {describe, expect, it} from 'vitest'

import {viteBuildTarget} from './index'

describe('viteBuildTarget()', () => {
  it('lists the oldest version of each browser of the baseline', () => {
    expect(viteBuildTarget(['node >=22.12', 'baseline 2024'])).toEqual([
      'chrome130',
      'edge130',
      'firefox132',
      'ios18.2',
      'safari18.2',
    ])
  })
})
