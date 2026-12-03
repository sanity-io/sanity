import {createClient} from '@sanity/client'
import {describe, expect, it} from 'vitest'

import {createMockAuthStore} from '../../core/store/auth/mock/createMockAuthStore'
import {defineCliConfig, getStudioCliTooling} from '../cli'

describe('defineCliConfig', () => {
  it('ignores a project-root _document component unless opted back in', () => {
    expect(defineCliConfig({}).unstable_documentComponent).toBe(false)
    expect(defineCliConfig({reactStrictMode: false})).toEqual({
      unstable_documentComponent: false,
      reactStrictMode: false,
    })
    expect(defineCliConfig({unstable_documentComponent: true}).unstable_documentComponent).toBe(
      true,
    )
    expect(defineCliConfig({unstable_documentComponent: false}).unstable_documentComponent).toBe(
      false,
    )
  })
})

describe('getStudioCliTooling', () => {
  it('resolves each workspace as its own single source for CLIs that read `unstable_sources`', async () => {
    const projectId = 'ppsg7ml5'
    const dataset = 'production'
    const client = createClient({projectId, dataset, apiVersion: '2021-06-07', useCdn: false})
    const {resolveWorkspaces} = await getStudioCliTooling()

    const [workspace] = await resolveWorkspaces({
      projectId,
      dataset,
      auth: createMockAuthStore({client, currentUser: null}),
    })

    expect(workspace).toMatchObject({type: 'workspace', name: 'default', projectId, dataset})
    expect(workspace).toHaveProperty('unstable_sources', [
      expect.objectContaining({name: 'default', projectId, dataset, schema: workspace.schema}),
    ])
  })
})
