import {type SanityDocument} from '@sanity/types'
import {beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createMockSanityClient} from '../../../../../../test/mocks/mockSanityClient'
import {type OperationArgs} from '../operations/types'
import {isLiveEditEnabled} from '../utils/isLiveEditEnabled'
import {unpublish} from './unpublish'

vi.mock('../utils/isLiveEditEnabled', () => ({isLiveEditEnabled: vi.fn()}))

beforeEach(() => {
  ;(isLiveEditEnabled as Mock).mockImplementation(() => false)
})

/**
 * A variant-scoped version snapshot: `_system.variants` set, bundle per `bundleId`. Release
 * bundles carry the `_system.release` reference, matching real release-scoped variant documents.
 */
function variantVersion(bundleId: 'drafts' | 'rSummer' | undefined): SanityDocument {
  const isReleaseBundle = Boolean(bundleId) && bundleId !== 'drafts'
  return {
    _id: 'versions.varscope.my-id',
    _type: 'example',
    _rev: 'variantRev',
    _createdAt: '2021-09-14T22:48:02.303Z',
    _updatedAt: '2021-09-14T22:48:02.303Z',
    _system: {
      ...(bundleId ? {bundleId} : {}),
      ...(isReleaseBundle ? {release: {_ref: `_.releases.${bundleId}`, _weak: true}} : {}),
      variants: [{_ref: '_.variants.french', _key: 'k-123'}],
      group: {_ref: 'my-id', _weak: true},
      scopeId: 'varscope',
    },
  }
}

const BASE_PAIR = {draftId: 'drafts.my-id', publishedId: 'my-id'}
const RELEASE_PAIR = {...BASE_PAIR, versionId: 'versions.rSummer.my-id'}
const VARIANT_PAIR = {...BASE_PAIR, versionId: 'versions.varscope.my-id'}

/** A plain (non-variant) release version snapshot. */
function releaseVersion(options: {markedForUnpublish?: boolean} = {}): SanityDocument {
  return {
    _id: RELEASE_PAIR.versionId,
    _type: 'example',
    _rev: 'releaseRev',
    _createdAt: '2021-09-14T22:48:02.303Z',
    _updatedAt: '2021-09-14T22:48:02.303Z',
    _system: {
      bundleId: 'rSummer',
      release: {_ref: '_.releases.rSummer', _weak: true},
      group: {_ref: 'my-id', _weak: true},
      scopeId: 'rSummer',
      ...(options.markedForUnpublish ? {delete: true} : {}),
    },
  }
}

describe('unpublish', () => {
  describe('disabled', () => {
    it('returns NOT_PUBLISHED when there is no published document', () => {
      expect(
        unpublish.disabled({
          typeName: 'blah',
          idPair: BASE_PAIR,
          snapshots: {draft: {} as SanityDocument, published: null},
        } as unknown as OperationArgs),
      ).toBe('NOT_PUBLISHED')
    })

    it('is enabled when the checked-out version is the variant-of-published document', () => {
      expect(
        unpublish.disabled({
          typeName: 'blah',
          idPair: VARIANT_PAIR,
          snapshots: {version: variantVersion(undefined)},
        } as unknown as OperationArgs),
      ).toBe(false)
    })

    it('is enabled for a release-scoped variant (soft unpublish as part of the release)', () => {
      expect(
        unpublish.disabled({
          typeName: 'blah',
          idPair: VARIANT_PAIR,
          snapshots: {version: variantVersion('rSummer')},
        } as unknown as OperationArgs),
      ).toBe(false)
    })

    it('returns NOT_PUBLISHED for a drafts-scoped variant (nothing published in its slot)', () => {
      expect(
        unpublish.disabled({
          typeName: 'blah',
          idPair: VARIANT_PAIR,
          // The base published existing says nothing about the VARIANT being published.
          snapshots: {version: variantVersion('drafts'), published: {} as SanityDocument},
        } as unknown as OperationArgs),
      ).toBe('NOT_PUBLISHED')
    })

    it('returns ALREADY_UNPUBLISHED for a release-scoped variant already marked for unpublish', () => {
      const version = variantVersion('rSummer')

      expect(
        unpublish.disabled({
          typeName: 'blah',
          idPair: {...BASE_PAIR, versionId: version._id},
          snapshots: {
            version: {...version, _system: {...version._system, delete: true}},
            published: {} as SanityDocument,
          },
        } as unknown as OperationArgs),
      ).toBe('ALREADY_UNPUBLISHED')
    })

    it('is enabled for a release version of a published document', () => {
      expect(
        unpublish.disabled({
          typeName: 'blah',
          idPair: RELEASE_PAIR,
          snapshots: {
            draft: null,
            published: {} as SanityDocument,
            version: releaseVersion(),
          },
        } as unknown as OperationArgs),
      ).toBe(false)
    })

    it('returns NOT_PUBLISHED for a release version with nothing published to unpublish', () => {
      expect(
        unpublish.disabled({
          typeName: 'blah',
          idPair: RELEASE_PAIR,
          snapshots: {draft: null, published: null, version: releaseVersion()},
        } as unknown as OperationArgs),
      ).toBe('NOT_PUBLISHED')
    })

    it('returns ALREADY_UNPUBLISHED for a release version already marked for unpublish', () => {
      expect(
        unpublish.disabled({
          typeName: 'blah',
          idPair: RELEASE_PAIR,
          snapshots: {
            draft: null,
            published: {} as SanityDocument,
            version: releaseVersion({markedForUnpublish: true}),
          },
        } as unknown as OperationArgs),
      ).toBe('ALREADY_UNPUBLISHED')
    })
  })

  describe('execute', () => {
    it('routes a variant-of-published version to the variant unpublish action without a bundleId', () => {
      const client = createMockSanityClient()

      unpublish.execute({
        client,
        idPair: {
          draftId: 'drafts.my-id',
          publishedId: 'my-id',
          versionId: 'versions.varscope.my-id',
        },
        snapshots: {version: variantVersion(undefined)},
      } as unknown as OperationArgs)

      expect(client.$log.observable.action).toEqual([
        {
          actions: {
            actionType: 'sanity.action.document.variant.unpublish',
            publishedId: 'my-id',
            variantId: 'french',
          },
          options: {tag: 'document.unpublish', skipCrossDatasetReferenceValidation: true},
        },
      ])
      // `toEqual` treats a missing key and an explicit `undefined` as equal, so assert the
      // bundleId is genuinely not 'drafts' (an undefined bundleId addresses the published
      // variant; the serialized payload omits the field).
      // @ts-expect-error - $log is not typed
      expect(client.$log.observable.action[0].actions.bundleId).toBeUndefined()
    })

    it('omits the bundleId key when the version carries a null bundleId', () => {
      const client = createMockSanityClient()
      const version = variantVersion(undefined)

      unpublish.execute({
        client,
        idPair: VARIANT_PAIR,
        snapshots: {version: {...version, _system: {...version._system, bundleId: null}}},
      } as unknown as OperationArgs)

      const payload = JSON.parse(JSON.stringify(client.$log.observable.action[0].actions))
      expect(payload).not.toHaveProperty('bundleId')
    })

    it('sends the release bundleId when unpublishing a release-scoped variant', () => {
      const client = createMockSanityClient()

      unpublish.execute({
        client,
        idPair: {
          draftId: 'drafts.my-id',
          publishedId: 'my-id',
          versionId: 'versions.varscope.my-id',
        },
        snapshots: {version: variantVersion('rSummer')},
      } as unknown as OperationArgs)

      expect(client.$log.observable.action).toEqual([
        {
          actions: {
            actionType: 'sanity.action.document.variant.unpublish',
            publishedId: 'my-id',
            variantId: 'french',
            bundleId: 'rSummer',
          },
          options: {tag: 'document.unpublish', skipCrossDatasetReferenceValidation: true},
        },
      ])
    })

    it('throws when executing against a drafts-scoped variant', () => {
      const client = createMockSanityClient()

      expect(() => {
        unpublish.execute({
          client,
          idPair: {
            draftId: 'drafts.my-id',
            publishedId: 'my-id',
            versionId: 'versions.varscope.my-id',
          },
          snapshots: {version: variantVersion('drafts')},
        } as unknown as OperationArgs)
      }).toThrow('Cannot unpublish a draft variant')

      expect(client.$log.observable.action).toEqual([])
    })

    it('keeps the base unpublish action for non-variant documents', () => {
      const client = createMockSanityClient()

      unpublish.execute({
        client,
        idPair: BASE_PAIR,
        snapshots: {published: {} as SanityDocument},
      } as unknown as OperationArgs)

      expect(client.$log.observable.action).toEqual([
        {
          actions: {
            actionType: 'sanity.action.document.unpublish',
            draftId: 'drafts.my-id',
            publishedId: 'my-id',
          },
          options: {tag: 'document.unpublish', skipCrossDatasetReferenceValidation: true},
        },
      ])
    })

    it('routes a release version to the version unpublish action', () => {
      const client = createMockSanityClient()

      unpublish.execute({
        client,
        idPair: RELEASE_PAIR,
        snapshots: {published: {} as SanityDocument, version: releaseVersion()},
      } as unknown as OperationArgs)

      expect(client.$log.observable.action).toEqual([
        {
          actions: {
            actionType: 'sanity.action.document.version.unpublish',
            versionId: 'versions.rSummer.my-id',
            publishedId: 'my-id',
          },
          options: {tag: 'document.unpublish', skipCrossDatasetReferenceValidation: true},
        },
      ])
      // The release unpublish must not write into the base draft: including a `draftId` here
      // would restore release content into `drafts.my-id`.
      // @ts-expect-error - $log is not typed
      expect(client.$log.observable.action[0].actions.draftId).toBeUndefined()
    })
  })
})
