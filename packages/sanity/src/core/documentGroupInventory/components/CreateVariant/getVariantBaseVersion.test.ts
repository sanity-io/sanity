import {describe, expect, it} from 'vitest'

import {activeASAPRelease} from '../../../releases/__fixtures__/release.fixture'
import {type VersionInfoDocumentStub} from '../../../releases/store/types'
import {AGENT_BUNDLE_PREFIX} from '../../../store/agent/constants'
import {getVariantBaseVersion} from './getVariantBaseVersion'

const GROUP_ID = 'document'
const SUMMER_SALE = '_.variants.summer-sale'

function version(
  id: string,
  system: Partial<VersionInfoDocumentStub['_system']> = {},
): VersionInfoDocumentStub {
  return {
    _id: id,
    _rev: 'rev',
    _createdAt: '2026-01-01T00:00:00.000Z',
    _updatedAt: '2026-01-01T00:00:00.000Z',
    _type: 'author',
    _system: {group: {_ref: GROUP_ID, _weak: true}, ...system},
  }
}

const PUBLISHED = version(GROUP_ID)
const DRAFT = version(`drafts.${GROUP_ID}`, {bundleId: 'drafts'})
const IN_ASAP = version(`versions.${activeASAPRelease.name}.${GROUP_ID}`, {
  bundleId: activeASAPRelease.name,
  release: {_ref: activeASAPRelease._id, _weak: true},
})
const SUMMER_SALE_PUBLISHED = version('summer-sale-published', {
  variants: [{_ref: SUMMER_SALE, _key: 'summer-sale'}],
})
const SUMMER_SALE_DRAFT = version('summer-sale-draft', {
  bundleId: 'drafts',
  variants: [{_ref: SUMMER_SALE, _key: 'summer-sale'}],
})

const ASAP = {type: 'release', releaseId: activeASAPRelease._id} as const

describe('getVariantBaseVersion', () => {
  it("starts from the variant's own draft, then its published version", () => {
    expect(
      getVariantBaseVersion({
        variantId: SUMMER_SALE,
        bundle: ASAP,
        versions: [PUBLISHED, DRAFT, IN_ASAP, SUMMER_SALE_DRAFT, SUMMER_SALE_PUBLISHED],
      }),
    ).toBe(SUMMER_SALE_DRAFT)

    const versions = [PUBLISHED, DRAFT, IN_ASAP, SUMMER_SALE_PUBLISHED]
    expect(
      getVariantBaseVersion({variantId: SUMMER_SALE, bundle: {type: 'drafts'}, versions}),
    ).toBe(SUMMER_SALE_PUBLISHED)
    expect(getVariantBaseVersion({variantId: SUMMER_SALE, bundle: ASAP, versions})).toBe(
      SUMMER_SALE_PUBLISHED,
    )
  })

  it('starts a draft from the default draft, then the default published version', () => {
    expect(
      getVariantBaseVersion({
        variantId: SUMMER_SALE,
        bundle: {type: 'drafts'},
        versions: [PUBLISHED, DRAFT, IN_ASAP],
      }),
    ).toBe(DRAFT)

    expect(
      getVariantBaseVersion({
        variantId: SUMMER_SALE,
        bundle: {type: 'drafts'},
        versions: [PUBLISHED, IN_ASAP],
      }),
    ).toBe(PUBLISHED)
  })

  it('starts a release version from the default in that release, then falls back like a draft', () => {
    expect(
      getVariantBaseVersion({variantId: SUMMER_SALE, bundle: ASAP, versions: [DRAFT, IN_ASAP]}),
    ).toBe(IN_ASAP)

    expect(
      getVariantBaseVersion({variantId: SUMMER_SALE, bundle: ASAP, versions: [PUBLISHED, DRAFT]}),
    ).toBe(DRAFT)

    expect(
      getVariantBaseVersion({variantId: SUMMER_SALE, bundle: ASAP, versions: [PUBLISHED]}),
    ).toBe(PUBLISHED)
  })

  it('resolves as for drafts while Add to is not picked', () => {
    expect(
      getVariantBaseVersion({
        variantId: SUMMER_SALE,
        bundle: undefined,
        versions: [PUBLISHED, DRAFT, IN_ASAP],
      }),
    ).toBe(DRAFT)
  })

  it('starts from the default version of the bundle while no variant is picked', () => {
    const versions = [PUBLISHED, DRAFT, IN_ASAP, SUMMER_SALE_PUBLISHED]

    expect(getVariantBaseVersion({variantId: undefined, bundle: {type: 'drafts'}, versions})).toBe(
      DRAFT,
    )
    expect(getVariantBaseVersion({variantId: undefined, bundle: ASAP, versions})).toBe(IN_ASAP)
  })

  it('has nothing to start from only when the document has no version at all', () => {
    expect(
      getVariantBaseVersion({variantId: SUMMER_SALE, bundle: {type: 'drafts'}, versions: []}),
    ).toBeUndefined()
  })

  it('falls back to a release version when the document lives only in a release', () => {
    expect(
      getVariantBaseVersion({variantId: undefined, bundle: {type: 'drafts'}, versions: [IN_ASAP]}),
    ).toBe(IN_ASAP)
  })

  it('is undefined only when the document has no version', () => {
    expect(
      getVariantBaseVersion({variantId: undefined, bundle: undefined, versions: []}),
    ).toBeUndefined()
  })

  it('never falls back to a version an agent proposes', () => {
    const agentVersion = version(`versions.${AGENT_BUNDLE_PREFIX}proposal.${GROUP_ID}`, {
      bundleId: `${AGENT_BUNDLE_PREFIX}proposal`,
    })
    expect(
      getVariantBaseVersion({
        variantId: undefined,
        bundle: {type: 'drafts'},
        versions: [agentVersion],
      }),
    ).toBeUndefined()
    expect(
      getVariantBaseVersion({
        variantId: undefined,
        bundle: {type: 'drafts'},
        versions: [agentVersion, IN_ASAP],
      }),
    ).toBe(IN_ASAP)
  })
})
