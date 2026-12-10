import {render, screen} from '@testing-library/react'
import {CommentsEnabledContext} from 'sanity/_singletons'
import {describe, expect, it} from 'vitest'

import {createTestProvider} from '../../../../../../test/testUtils/TestProvider'
import {useCommentsEnabled} from '../../../hooks/useCommentsEnabled'
import {CommentsEnabledProvider} from '../CommentsEnabledProvider'

function EnabledProbe() {
  return <span data-testid="enabled">{String(useCommentsEnabled())}</span>
}

async function renderProvider(documentType: string, parentEnabled?: boolean) {
  const wrapper = await createTestProvider({
    config: {document: {comments: {enabled: ({documentType: type}) => type !== 'settings'}}},
  })
  const provider = (
    <CommentsEnabledProvider documentId="drafts.doc-1" documentType={documentType}>
      <EnabledProbe />
    </CommentsEnabledProvider>
  )

  render(
    parentEnabled === undefined ? (
      provider
    ) : (
      <CommentsEnabledContext value={parentEnabled}>{provider}</CommentsEnabledContext>
    ),
    {wrapper},
  )
  return screen.getByTestId('enabled').textContent
}

describe('CommentsEnabledProvider (legacy)', () => {
  it('resolves comments from the config when nothing above decided', async () => {
    expect(await renderProvider('article')).toBe('true')
  })

  it('keeps comments off for a document type the config disables', async () => {
    expect(await renderProvider('settings')).toBe('false')
  })

  it('keeps comments off when an ancestor turned them off', async () => {
    // The diff view's panes turn comments off above every document layout they compose
    expect(await renderProvider('article', false)).toBe('false')
  })

  it('still resolves the config for the document when an ancestor enabled comments', async () => {
    expect(await renderProvider('settings', true)).toBe('false')
  })
})
