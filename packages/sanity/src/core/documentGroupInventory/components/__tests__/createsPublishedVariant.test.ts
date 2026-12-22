import {describe, expect, it} from 'vitest'

import {createsPublishedVariant} from '../DocumentGroupInventory'

describe('createsPublishedVariant', () => {
  it('creates the draft variant for a document with drafts', () => {
    expect(createsPublishedVariant(false, true)).toBe(false)
    expect(createsPublishedVariant(undefined, true)).toBe(false)
  })

  it('creates the published variant for a live-edit document, with drafts on', () => {
    expect(createsPublishedVariant(true, true)).toBe(true)
  })

  it('creates the published variant in a workspace with drafts off', () => {
    expect(createsPublishedVariant(false, false)).toBe(true)
  })
})
