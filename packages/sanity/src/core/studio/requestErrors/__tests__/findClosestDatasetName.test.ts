import {describe, expect, it} from 'vitest'

import {findClosestDatasetName} from '../findClosestDatasetName'

describe('findClosestDatasetName', () => {
  it.each([
    ['prodution', ['staging', 'production'], 'production'],
    ['prod', ['staging', 'production'], 'production'],
    ['production-old', ['staging', 'production'], 'production'],
    ['staging2', ['staging1', 'staging'], 'staging1'],
  ])('suggests a dataset for %s out of %j', (name, candidates, expected) => {
    expect(findClosestDatasetName(name, candidates)).toBe(expected)
  })

  it.each([
    ['nonexistent', ['staging', 'production']],
    ['test', ['production']],
    ['production', []],
  ])('suggests nothing for %s out of %j', (name, candidates) => {
    expect(findClosestDatasetName(name, candidates)).toBeUndefined()
  })
})
