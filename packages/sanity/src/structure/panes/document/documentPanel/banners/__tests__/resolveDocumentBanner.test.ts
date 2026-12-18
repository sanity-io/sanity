import {defineType, type ObjectSchemaType} from '@sanity/types'
import {isValidElement} from 'react'
import {describe, expect, it} from 'vitest'

import {createSchema} from '../../../../../../core/schema/createSchema'
import {type DocumentBannerId} from '../documentBannerDefinition'
import {documentBannerRegistry} from '../documentBannerRegistry'
import {type DocumentBannerState} from '../documentBannerState'
import {resolveDocumentBanner} from '../resolveDocumentBanner'
import {bannerConditionStates, noBannerState} from './documentBannerFixtures'

const schemaType = createSchema({
  name: 'test',
  types: [
    defineType({name: 'article', type: 'document', fields: [{name: 'title', type: 'string'}]}),
  ],
}).get('article') as ObjectSchemaType

const registryIds = documentBannerRegistry.map((banner) => banner.id)

function stateFor(...ids: DocumentBannerId[]): DocumentBannerState {
  return noBannerState(schemaType, Object.assign({}, ...ids.map((id) => bannerConditionStates[id])))
}

function resolvedId(state: DocumentBannerState): DocumentBannerId | undefined {
  return resolveDocumentBanner(state, documentBannerRegistry)?.id
}

/** Undoes what makes the banner's own condition hold, leaving every other field as it is. */
function withoutCondition(state: DocumentBannerState, id: DocumentBannerId): DocumentBannerState {
  const baseline = noBannerState(schemaType)
  const next = {...state}
  for (const key of Object.keys(bannerConditionStates[id]) as (keyof DocumentBannerState)[]) {
    if (key !== 'selectedPerspective') Object.assign(next, {[key]: baseline[key]})
  }
  return next
}

describe('resolveDocumentBanner', () => {
  it('lists every banner once', () => {
    expect(new Set(registryIds).size).toBe(registryIds.length)
    expect(registryIds.toSorted()).toEqual(
      (Object.keys(bannerConditionStates) as DocumentBannerId[]).toSorted(),
    )
  })

  it('resolves to no banner when no condition holds', () => {
    expect(resolveDocumentBanner(noBannerState(schemaType), documentBannerRegistry)).toBe(undefined)
  })

  describe('every banner is reachable', () => {
    it.each(registryIds)('%s', (id) => {
      const state = stateFor(id)
      const banner = resolveDocumentBanner(state, documentBannerRegistry)

      expect(banner?.id).toBe(id)
      expect(isValidElement(banner?.render(state))).toBe(true)
    })
  })

  it('renders one banner at a time, in registry order, when every condition holds', () => {
    // The two variant banners read the one variant case, so they never hold together
    const ids = registryIds.filter((id) => id !== 'variant-definition-not-found')
    let state = stateFor(...ids)
    const resolvedInOrder: (DocumentBannerId | undefined)[] = []
    for (const id of ids) {
      resolvedInOrder.push(resolvedId(state))
      state = withoutCondition(state, id)
    }

    expect(resolvedInOrder).toEqual(ids)
    expect(resolvedId(state)).toBe(undefined)
  })

  describe('banners that used to render together', () => {
    it.each<[DocumentBannerId[], DocumentBannerId]>([
      // In the published perspective a deleted document only exists as a new document there, so
      // its banner comes first: Restore is the way back to the document.
      [['deleted-document', 'choose-new-document-destination'], 'deleted-document'],
      [
        ['choose-new-document-destination', 'archived-selected-release'],
        'choose-new-document-destination',
      ],
      [['scheduled-draft-override', 'insufficient-permission'], 'scheduled-draft-override'],
      [['insufficient-permission', 'see-draft'], 'insufficient-permission'],
      [['insufficient-permission', 'deprecated-document-type'], 'insufficient-permission'],
      [['revision-not-found', 'reference-changed'], 'revision-not-found'],
      [['deprecated-document-type', 'canvas-linked'], 'deprecated-document-type'],
      [['canvas-linked', 'see-draft'], 'canvas-linked'],
      [['archived-selected-release', 'unpublished-document'], 'archived-selected-release'],
      [['deleted-document', 'insufficient-permission'], 'deleted-document'],
    ])('%j shows %s', (ids, expected) => {
      expect(resolvedId(stateFor(...ids))).toBe(expected)
    })
  })

  describe('outside the form view', () => {
    it.each<[DocumentBannerId, boolean]>(
      registryIds.map((id) => [
        id,
        [
          'archived-release',
          'choose-new-document-destination',
          'paused-scheduled-draft',
          'scheduled-release',
          'variant-definition-not-found',
          'document-not-in-variant',
          'document-not-in-release',
        ].includes(id),
      ]),
    )('%s shows: %s', (id, shows) => {
      expect(resolvedId({...stateFor(id), isFormView: false})).toBe(shows ? id : undefined)
    })
  })

  describe('while permissions load', () => {
    it.each<[DocumentBannerId, boolean]>(
      registryIds.map((id) => [
        id,
        [
          'archived-release',
          'choose-new-document-destination',
          'paused-scheduled-draft',
          'scheduled-release',
          'variant-definition-not-found',
          'document-not-in-variant',
          'document-not-in-release',
          'obsolete-draft',
        ].includes(id),
      ]),
    )('%s shows: %s', (id, shows) => {
      expect(resolvedId({...stateFor(id), isPermissionsLoading: true})).toBe(shows ? id : undefined)
    })

    it('shows a deleted document that must choose a new destination', () => {
      expect(
        resolvedId({
          ...stateFor('deleted-document', 'choose-new-document-destination'),
          isPermissionsLoading: true,
        }),
      ).toBe('deleted-document')
    })
  })
})
