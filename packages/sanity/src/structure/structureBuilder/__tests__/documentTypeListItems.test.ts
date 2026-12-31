import {describe, expect, it} from 'vitest'

import {getMockWorkspace} from '../../../../test/testUtils/getMockWorkspaceFromConfig'
import {type ChildResolver} from '../ChildResolver'
import {createStructureBuilder} from '../createStructureBuilder'
import {DocumentBuilder} from '../Document'
import {type Child} from '../StructureNodes'

function asChildResolver(child: Child): ChildResolver {
  if (typeof child === 'function') return child
  throw new Error('Expected the list child to be a resolver function')
}

describe('documentTypeListItems', () => {
  it('leaves the release and variant document types out of the default lists', async () => {
    const workspace = await getMockWorkspace({config: {beta: {variants: {enabled: true}}}})
    expect(workspace.schema.get('system.release')).toBeDefined()
    expect(workspace.schema.get('system.variant')).toBeDefined()

    const S = createStructureBuilder({workspace, perspectiveStack: []})
    const ids = S.documentTypeListItems().map((item) => item.getId())

    expect(ids).toContain('author')
    expect(ids).not.toContain('system.release')
    expect(ids).not.toContain('system.variant')
  })

  it('opens a document from a type list without a pane title, so it keeps its preview title', async () => {
    const workspace = await getMockWorkspace()
    const S = createStructureBuilder({workspace, perspectiveStack: []})
    const list = S.documentTypeList('author').serialize()

    const child = await asChildResolver(list.child)('author-1', {
      parent: list,
      index: 0,
      splitIndex: 0,
      path: ['author'],
      params: {},
      structureContext: S.context,
    })

    expect(child).toBeInstanceOf(DocumentBuilder)
    expect((child as DocumentBuilder).serialize().title).toBeUndefined()
  })
})
