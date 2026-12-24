import {describe, expect, it} from 'vitest'

import {
  createDocumentVersionEvent,
  deleteDocumentVersionEvent,
  editDocumentVersionEvent,
  publishDocumentVersionEvent,
} from './__fixtures__/events.fixture'
import {getNewestSelectableEventId} from './resolveRevisions'

const published = publishDocumentVersionEvent({id: 'publish'})
const discarded = deleteDocumentVersionEvent({id: 'discard', versionRevisionId: 'discard'})

describe('getNewestSelectableEventId', () => {
  it('is the newest event when that is not a deletion', () => {
    const edit = editDocumentVersionEvent({revisionId: 'edit'})
    expect(getNewestSelectableEventId([edit, published])).toBe(edit.id)
  })

  it('skips a discarded draft with everything that happened to it', () => {
    const edit = editDocumentVersionEvent({revisionId: 'edit', parentId: 'discard'})
    const created = createDocumentVersionEvent({id: 'create', parentId: 'discard'})
    expect(getNewestSelectableEventId([discarded, edit, created, published])).toBe('publish')
  })

  it('is not the deletion when the creation of the draft shares its id', () => {
    const created = createDocumentVersionEvent({id: 'discard', parentId: 'discard'})
    expect(getNewestSelectableEventId([discarded, created, published])).toBe('publish')
    expect(getNewestSelectableEventId([discarded, created])).toBeUndefined()
  })
})
