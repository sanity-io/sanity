import {describe, expect, it} from 'vitest'

import {getMockWorkspace} from '../../../../test/testUtils/getMockWorkspaceFromConfig'
import {createStructureBuilder} from '../createStructureBuilder'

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
})
