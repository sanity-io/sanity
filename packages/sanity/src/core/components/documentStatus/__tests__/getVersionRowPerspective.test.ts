import {describe, expect, it} from 'vitest'

import {type VersionInfoDocumentStub} from '../../../releases/store/types'
import {getVersionRowPerspective} from '../getVersionRowPerspective'

const GROUP_ID = 'article-1'

function version(
  id: string,
  system: Partial<VersionInfoDocumentStub['_system']>,
): VersionInfoDocumentStub {
  return {
    _id: id,
    _type: 'article',
    _rev: `${id}-rev`,
    _createdAt: '2026-01-01T00:00:00.000Z',
    _updatedAt: '2026-10-22T11:00:00.000Z',
    _system: {group: {_ref: GROUP_ID, _weak: true}, ...system},
  }
}

const VARIANTS = [{_ref: '_.variants.german', _key: 'german'}]

describe('getVersionRowPerspective', () => {
  it.each([undefined, null])(
    'opens a published variant with bundleId %s in the published perspective',
    (bundleId) => {
      const publishedVariant = version(`versions.sPublished.${GROUP_ID}`, {
        // @ts-expect-error -- `bundleId` is typed as optional, but the API sends `null`.
        bundleId,
        scopeId: 'sPublished',
        variants: VARIANTS,
      })
      expect(getVersionRowPerspective({version: publishedVariant})).toBe('published')
    },
  )

  it('opens a draft variant in the drafts perspective', () => {
    const draftVariant = version(`versions.sDraft.${GROUP_ID}`, {
      bundleId: 'drafts',
      scopeId: 'sDraft',
      variants: VARIANTS,
    })
    expect(getVersionRowPerspective({version: draftVariant})).toBe('drafts')
  })
})
