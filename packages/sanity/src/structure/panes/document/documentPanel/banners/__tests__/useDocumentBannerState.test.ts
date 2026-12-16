import {type ReleaseDocument, type SanityDocument} from '@sanity/client'
import {describe, expect, it} from 'vitest'

import {getOpenReleaseToEdit, isScheduledDraftOverridden} from '../useDocumentBannerState'

function release(name: string, metadata: Partial<ReleaseDocument['metadata']> = {}) {
  return {
    _id: `_.releases.${name}`,
    _type: 'system.release',
    _rev: `rev-${name}`,
    _createdAt: '2023-10-10T08:00:00Z',
    _updatedAt: '2023-10-10T09:00:00Z',
    name,
    state: 'active',
    metadata: {title: name, releaseType: 'asap', ...metadata},
  } satisfies ReleaseDocument
}

describe('getOpenReleaseToEdit', () => {
  const spring = release('rSpring')
  const summer = release('rSummer')
  const scheduledDraft = release('rScheduledDraft', {cardinality: 'one'})
  const versionOnly = {
    documentId: 'versions.rSpring.doc',
    isPinnedDraftOrPublished: true,
    onlyHasVersions: true,
    activeReleases: [spring, summer, scheduledDraft],
    documentVersions: ['versions.rSpring.doc', 'versions.rScheduledDraft.doc'],
  }

  it('lists the releases holding a version of a document that only exists in releases', () => {
    expect(getOpenReleaseToEdit(versionOnly)).toEqual({
      releaseId: 'rSpring',
      releases: [spring],
      currentRelease: spring,
    })
  })

  it.each([
    ['a draft is displayed', {documentId: 'drafts.doc'}],
    ['the published document is displayed', {documentId: 'doc'}],
    ['the document has a draft or published version', {onlyHasVersions: false}],
    ['a release perspective is selected', {isPinnedDraftOrPublished: false}],
    ['only scheduled drafts hold it', {documentVersions: ['versions.rScheduledDraft.doc']}],
  ])('does not apply when %s', (_, overrides) => {
    expect(getOpenReleaseToEdit({...versionOnly, ...overrides})).toBe(undefined)
  })
})

describe('isScheduledDraftOverridden', () => {
  const draft = (id: string, rev: string): Partial<SanityDocument> => ({
    _id: `drafts.${id}`,
    _rev: rev,
  })
  const scheduledDraft = (id: string, baseRev: string): SanityDocument => ({
    _id: `versions.rScheduledDraft.${id}`,
    _type: 'article',
    _rev: 'rev-scheduled',
    _createdAt: '2023-10-10T08:00:00Z',
    _updatedAt: '2023-10-10T09:00:00Z',
    _system: {base: {rev: baseRev}},
  })

  it('holds when the draft moved on from the revision the schedule was based on', () => {
    expect(
      isScheduledDraftOverridden({
        draftDocument: draft('doc1', 'rev-different'),
        scheduledDraftDocument: scheduledDraft('doc1', 'rev-base'),
      }),
    ).toBe(true)
  })

  it('does not hold while the revisions match', () => {
    expect(
      isScheduledDraftOverridden({
        draftDocument: draft('doc1', 'rev-same'),
        scheduledDraftDocument: scheduledDraft('doc1', 'rev-same'),
      }),
    ).toBe(false)
  })

  it('does not hold for another document', () => {
    expect(
      isScheduledDraftOverridden({
        draftDocument: draft('doc1', 'rev-base'),
        scheduledDraftDocument: scheduledDraft('doc2', 'rev-base'),
      }),
    ).toBe(false)
  })
})
