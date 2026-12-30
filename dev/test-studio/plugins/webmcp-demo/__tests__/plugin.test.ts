import {createClient} from '@sanity/client'
import {validateDocument} from 'sanity'
import {createWorkspaceFromConfig} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {describe, expect, it} from 'vitest'

import {article} from '../article'
import {webMcpDemo} from '../plugin'
import {createArticle} from './createRunContext'

const createWorkspace = () =>
  createWorkspaceFromConfig({
    projectId: 'project',
    dataset: 'dataset',
    // oxlint-disable-next-line typescript/no-deprecated -- `CurrentUser` still requires `role`
    currentUser: {id: 'user', name: 'Editor', email: '', role: '', roles: []},
    getClient: () => createClient({projectId: 'project', dataset: 'dataset', useCdn: false}),
    plugins: [webMcpDemo()],
  })

it('offers every demo capability in the workspace', async () => {
  const {capabilities} = await createWorkspace()
  expect(capabilities?.map(({name}) => name)).toEqual([
    'demo_confirm',
    'request_review',
    'archive_article',
    'find_missing_legal_notes',
    'set_legal_note',
    'publish_article',
  ])
})

describe('webmcpArticle', () => {
  it.each([
    {title: 'Launch', messages: []},
    {title: 'FORBIDDEN launch', messages: ['The title cannot contain "FORBIDDEN"']},
    {title: undefined, messages: ['Required']},
  ])('validates the title $title', async ({title, messages}) => {
    const markers = await validateDocument({
      document: createArticle({title}),
      workspace: await createWorkspace(),
    })
    expect(markers.map(({message}) => message)).toEqual(messages)
  })

  it('shows the reviewer in the preview title', () => {
    expect(
      article.preview?.prepare?.({title: 'Launch', reviewer: 'sam', subtitle: 'requested'}),
    ).toMatchObject({
      title: 'Launch (sam)',
    })
  })
})
