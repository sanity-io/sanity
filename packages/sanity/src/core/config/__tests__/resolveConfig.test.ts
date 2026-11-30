import {createClient} from '@sanity/client'
import {firstValueFrom, lastValueFrom, of} from 'rxjs'
import {bufferTime} from 'rxjs/operators'
import {describe, expect, it} from 'vitest'

import {createMockAuthStore} from '../../store/auth/mock/createMockAuthStore'
import {VARIANTS_NAME} from '../../variants/plugin'
import {definePlugin} from '../definePlugin'
import {createSourceFromConfig, createWorkspaceFromConfig, resolveConfig} from '../resolveConfig'
import {type DocumentInspectorContext, type PluginOptions} from '../types'

describe('resolveConfig', () => {
  it('throws on invalid tools property', async () => {
    expect.assertions(1)
    try {
      await firstValueFrom(
        resolveConfig({
          projectId: 'ppsg7ml5',
          dataset: 'production',
          // @ts-expect-error should be an array
          tools: {},
        }),
      )
    } catch (err) {
      expect(err.message).toMatch(
        'Expected `tools` to be an array or a function, but received object',
      )
    }
  })

  it('returns an observable that emits an array of fully resolved workspaces', async () => {
    const projectId = 'ppsg7ml5'
    const dataset = 'production'
    const client = createClient({
      projectId,
      apiVersion: '2021-06-07',
      dataset,
      useCdn: false,
    })

    const [workspace] = await firstValueFrom(
      resolveConfig({
        //the default name should be 'default', in both the workspace and the unstable_sources
        //name: 'default',
        dataset,
        projectId,
        auth: createMockAuthStore({client, currentUser: null}),
      }),
    )

    expect(workspace).toMatchObject({
      type: 'workspace',
      name: 'default',
      projectId: 'ppsg7ml5',
      dataset: 'production',
      unstable_sources: [
        {
          dataset: 'production',
          name: 'default',
          projectId: 'ppsg7ml5',
        },
      ],
    })
  })

  it('emits a new value if the auth stores emit a new auth state', async () => {
    const projectId = 'ppsg7ml5'
    const dataset = 'production'
    const client = createClient({
      projectId,
      apiVersion: '2021-06-07',
      dataset,
      useCdn: false,
    })

    const results = await lastValueFrom(
      resolveConfig({
        name: 'default',
        dataset,
        projectId,
        auth: {
          state: of(
            {authenticated: true, client, currentUser: null},
            {
              authenticated: true,
              client,
              currentUser: {
                id: 'test',
                name: 'test',
                email: 'hello@example.com',
                role: '',
                roles: [],
              },
            },
          ),
        },
      })
        // this will buffer the results emitted in the observable into an array
        .pipe(bufferTime(50)),
    )

    expect(results).toHaveLength(2)
    const [firstResult, secondResult] = results

    expect(firstResult).toMatchObject([
      {
        name: 'default',
        projectId: 'ppsg7ml5',
        dataset: 'production',
        currentUser: null,
        unstable_sources: [
          {
            dataset: 'production',
            name: 'default',
            projectId: 'ppsg7ml5',
          },
        ],
      },
    ])

    expect(secondResult).toMatchObject([
      {
        type: 'workspace',
        name: 'default',
        projectId: 'ppsg7ml5',
        dataset: 'production',
        // note the extra user here
        currentUser: {
          id: 'test',
          name: 'test',
          email: 'hello@example.com',
        },
        unstable_sources: [
          {
            dataset: 'production',
            name: 'default',
            projectId: 'ppsg7ml5',
          },
        ],
      },
    ])
  })

  it('includes all the default plugins', async () => {
    const projectId = 'ppsg7ml5'
    const dataset = 'production'
    const client = createClient({
      projectId,
      apiVersion: '2021-06-07',
      dataset,
      useCdn: false,
    })
    const mockPlugin = definePlugin({name: 'sanity/mock-plugin'})
    const [workspace] = await firstValueFrom(
      resolveConfig({
        name: 'default',
        dataset,
        projectId,
        auth: createMockAuthStore({client, currentUser: null}),
        plugins: [mockPlugin()],
      }),
    )
    expect(workspace.__internal.options.plugins).toMatchObject([
      {name: 'sanity/mock-plugin'},
      {name: 'sanity/comments'},
      {name: 'sanity/tasks'},
      {name: 'sanity/scheduled-publishing'},
      {name: 'sanity/releases'},
      {name: 'sanity/canvas-integration'},
      {name: 'sanity/schedules'},
      {name: 'sanity/singleDocRelease'},
    ])
  })
  it('resolves a single schedules tool when @sanity/scheduled-publishing is installed', async () => {
    const projectId = 'ppsg7ml5'
    const dataset = 'production'
    const client = createClient({
      projectId,
      apiVersion: '2021-06-07',
      dataset,
      useCdn: false,
    })
    const scheduledPublishing = definePlugin({
      name: '@sanity/scheduled-publishing',
      tools: (prev) => [...prev, {name: 'schedules', title: 'Schedules', component: () => null}],
    })
    const [workspace] = await firstValueFrom(
      resolveConfig({
        name: 'default',
        dataset,
        projectId,
        auth: createMockAuthStore({client, currentUser: null}),
        plugins: [scheduledPublishing()],
      }),
    )

    const pluginNames = workspace.__internal.options.plugins?.map((plugin) => plugin.name)
    expect(pluginNames).toContain('@sanity/scheduled-publishing')
    expect(pluginNames).not.toContain('sanity/scheduled-publishing')
    expect(workspace.tools.filter((tool) => tool.name === 'schedules')).toHaveLength(1)
  })
  it('still registers the comments plugin as sanity/comments when legacy is enabled', async () => {
    const projectId = 'ppsg7ml5'
    const dataset = 'production'
    const client = createClient({
      projectId,
      apiVersion: '2021-06-07',
      dataset,
      useCdn: false,
    })
    const mockPlugin = definePlugin({name: 'sanity/mock-plugin'})
    const [workspace] = await firstValueFrom(
      resolveConfig({
        name: 'default',
        dataset,
        projectId,
        auth: createMockAuthStore({client, currentUser: null}),
        plugins: [mockPlugin()],
        comments: {legacy: true},
      }),
    )
    const commentsPlugins =
      workspace.__internal.options.plugins?.filter((plugin) => plugin.name === 'sanity/comments') ??
      []
    expect(commentsPlugins).toHaveLength(1)
  })
  it('wont include variants default plugin by default', async () => {
    const projectId = 'ppsg7ml5'
    const dataset = 'production'
    const client = createClient({
      projectId,
      apiVersion: '2021-06-07',
      dataset,
      useCdn: false,
    })
    const [workspace] = await firstValueFrom(
      resolveConfig({
        name: 'default',
        dataset,
        projectId,
        auth: createMockAuthStore({client, currentUser: null}),
        plugins: [], // No plugins
      }),
    )
    const pluginNames = workspace.__internal.options.plugins?.map((p) => p.name) ?? []
    expect(pluginNames).not.toContain(VARIANTS_NAME)
  })
  it('includes variants default plugin when the feature is enabled', async () => {
    const projectId = 'ppsg7ml5'
    const dataset = 'production'
    const client = createClient({
      projectId,
      apiVersion: '2021-06-07',
      dataset,
      useCdn: false,
    })
    const [workspace] = await firstValueFrom(
      resolveConfig({
        name: 'default',
        dataset,
        projectId,
        auth: createMockAuthStore({client, currentUser: null}),
        plugins: [], // No plugins
        beta: {
          variants: {
            enabled: true,
          },
        },
      }),
    )
    const pluginNames = workspace.__internal.options.plugins?.map((p) => p.name) ?? []
    expect(pluginNames).toContain(VARIANTS_NAME)
  })
  it('wont include releases plugin if the feature is disabled', async () => {
    const projectId = 'ppsg7ml5'
    const dataset = 'production'
    const client = createClient({
      projectId,
      apiVersion: '2021-06-07',
      dataset,
      useCdn: false,
    })
    const [workspace] = await firstValueFrom(
      resolveConfig({
        name: 'default',
        dataset,
        projectId,
        auth: createMockAuthStore({client, currentUser: null}),
        plugins: [], // No plugins
        releases: {
          enabled: false,
        },
      }),
    )
    const pluginNames = workspace.__internal.options.plugins?.map((p) => p.name) ?? []
    expect(pluginNames).toContain('sanity/singleDocRelease')
    expect(pluginNames).toContain('sanity/schedules')
    expect(pluginNames).not.toContain('sanity/releases')
  })
  it('wont include single doc release plugin if the feature is disabled', async () => {
    const projectId = 'ppsg7ml5'
    const dataset = 'production'
    const client = createClient({
      projectId,
      apiVersion: '2021-06-07',
      dataset,
      useCdn: false,
    })
    const [workspace] = await firstValueFrom(
      resolveConfig({
        name: 'default',
        dataset,
        projectId,
        auth: createMockAuthStore({client, currentUser: null}),
        plugins: [], // No plugins
        scheduledDrafts: {
          enabled: false,
        },
      }),
    )
    const pluginNames = workspace.__internal.options.plugins?.map((p) => p.name) ?? []
    expect(pluginNames).not.toContain('sanity/singleDocRelease')
    expect(pluginNames).toContain('sanity/schedules')
    expect(pluginNames).toContain('sanity/releases')
  })
  it('wont include schedules, if both releases and single doc is disabled', async () => {
    const projectId = 'ppsg7ml5'
    const dataset = 'production'
    const client = createClient({
      projectId,
      apiVersion: '2021-06-07',
      dataset,
      useCdn: false,
    })
    const [workspace] = await firstValueFrom(
      resolveConfig({
        name: 'default',
        dataset,
        projectId,
        auth: createMockAuthStore({client, currentUser: null}),
        plugins: [], // No plugins
        releases: {
          enabled: false,
        },
        scheduledDrafts: {
          enabled: false,
        },
      }),
    )
    const pluginNames = workspace.__internal.options.plugins?.map((p) => p.name) ?? []
    expect(pluginNames).not.toContain('sanity/singleDocRelease')
    expect(pluginNames).not.toContain('sanity/schedules')
    expect(pluginNames).not.toContain('sanity/releases')
  })

  it('wont include scheduled publishing default plugin', async () => {
    // Schedule publishing should not be included when none other plugin is included in the user config.
    const projectId = 'ppsg7ml5'
    const dataset = 'production'
    const client = createClient({
      projectId,
      apiVersion: '2021-06-07',
      dataset,
      useCdn: false,
    })
    const [workspace] = await firstValueFrom(
      resolveConfig({
        name: 'default',
        dataset,
        projectId,
        auth: createMockAuthStore({client, currentUser: null}),
        plugins: [], // No plugins
      }),
    )

    expect(workspace.__internal.options.plugins).toMatchObject([
      {name: 'sanity/comments'},
      {name: 'sanity/tasks'},
      {name: 'sanity/releases'},
      {name: 'sanity/canvas-integration'},
      {name: 'sanity/schedules'},
      {name: 'sanity/singleDocRelease'},
    ])
  })
})

describe('createWorkspaceFromConfig', () => {
  it('creates a promise that resolves to a full workspace', async () => {
    const projectId = 'ppsg7ml5'
    const dataset = 'production'

    const workspace = await createWorkspaceFromConfig({
      projectId,
      dataset,
      name: 'default',
    })

    expect(workspace).toMatchObject({
      type: 'workspace',
      name: 'default',
      projectId: 'ppsg7ml5',
      dataset: 'production',
      currentUser: null,
      unstable_sources: [
        {
          dataset: 'production',
          name: 'default',
          projectId: 'ppsg7ml5',
        },
      ],
    })
  })

  it('allows overriding the `currentUser` and `getClient`', async () => {
    const projectId = 'ppsg7ml5'
    const dataset = 'production'
    const getClient = () =>
      createClient({
        projectId,
        apiVersion: '2021-06-07',
        dataset,
        useCdn: false,
      })
    const currentUser = {
      id: 'test',
      name: 'test',
      email: 'hello@example.com',
      role: '',
      roles: [],
    }

    const workspace = await createWorkspaceFromConfig({
      projectId,
      dataset,
      name: 'default',
      getClient,
      currentUser,
    })

    expect(workspace).toMatchObject({
      type: 'workspace',
      name: 'default',
      projectId: 'ppsg7ml5',
      dataset: 'production',
      currentUser: {
        id: 'test',
        name: 'test',
        email: 'hello@example.com',
      },
      unstable_sources: [
        {
          dataset: 'production',
          name: 'default',
          projectId: 'ppsg7ml5',
        },
      ],
    })
  })
})

describe('createSourceFromConfig', () => {
  it('calls `createWorkspaceFromConfig` and returns the first source', async () => {
    const projectId = 'ppsg7ml5'
    const dataset = 'production'

    const source = await createSourceFromConfig({
      projectId,
      dataset,
      name: 'default',
    })

    expect(source).toMatchObject({
      type: 'source',
      name: 'default',
      projectId: 'ppsg7ml5',
      dataset: 'production',
      currentUser: null,
    })
  })
})

describe('beta eventsAPI config', () => {
  const projectId = 'ppsg7ml5'
  const dataset = 'production'

  it('resolves releases from root config', async () => {
    const source = await createSourceFromConfig({
      projectId,
      dataset,
      beta: {eventsAPI: {releases: true}},
    })

    expect(source.beta?.eventsAPI?.releases).toBe(true)
  })
})

const rootTypes = (context: {dataset: string}) => ({
  variant: {conditions: [{name: 'audience', values: [context.dataset]}]},
})

describe('beta variants config', () => {
  const projectId = 'ppsg7ml5'
  const dataset = 'production'

  it('defaults variants to false', async () => {
    const source = await createSourceFromConfig({projectId, dataset})

    expect(source.beta?.variants?.enabled).toBe(false)
  })

  it('resolves variants from root config', async () => {
    const source = await createSourceFromConfig({
      projectId,
      dataset,
      beta: {variants: {enabled: true}},
    })

    expect(source.beta?.variants?.enabled).toBe(true)
  })

  it('resolves variants from plugin config', async () => {
    const source = await createSourceFromConfig({
      projectId,
      dataset,
      plugins: [
        definePlugin({
          name: 'sanity/beta-variants',
          beta: {variants: {enabled: true}},
        })(),
      ],
    })

    expect(source.beta?.variants?.enabled).toBe(true)
  })

  it('lets root config override plugin variants config', async () => {
    const source = await createSourceFromConfig({
      projectId,
      dataset,
      plugins: [
        definePlugin({
          name: 'sanity/beta-variants',
          beta: {variants: {enabled: false}},
        })(),
      ],
      beta: {variants: {enabled: true}},
    })

    expect(source.beta?.variants?.enabled).toBe(true)
  })

  it('throws when variants is not an object', async () => {
    await expect(
      createSourceFromConfig({
        projectId,
        dataset,
        beta: {
          // @ts-expect-error should be an object
          variants: 'enabled',
        },
      }),
    ).rejects.toThrow('Expected `beta.variants` to be an object, but received string')
  })

  it('throws when variants enabled is not a boolean', async () => {
    await expect(
      createSourceFromConfig({
        projectId,
        dataset,
        beta: {
          variants: {
            // @ts-expect-error should be a boolean
            enabled: 'enabled',
          },
        },
      }),
    ).rejects.toThrow('Expected `beta.variants.enabled` to be a boolean, but received string')
  })

  it('defaults types to undefined', async () => {
    const source = await createSourceFromConfig({
      projectId,
      dataset,
      beta: {variants: {enabled: true}},
    })

    expect(source.beta?.variants?.types).toBeUndefined()
  })

  it('resolves types from root config', async () => {
    const types = {variant: {label: 'Variant', conditions: [{name: 'audience', values: ['loyal']}]}}
    const source = await createSourceFromConfig({
      projectId,
      dataset,
      beta: {variants: {enabled: true, types}},
    })

    expect(source.beta?.variants?.types).toEqual(types)
  })

  it('rejects a type other than variant', async () => {
    await expect(
      createSourceFromConfig({
        projectId,
        dataset,
        beta: {
          variants: {
            enabled: true,
            types: {
              variant: {conditions: [{name: 'audience', values: ['loyal']}]},
              // @ts-expect-error language is not in the public types map yet
              language: {label: 'Language', conditions: [{name: 'locale', values: ['en']}]},
            },
          },
        },
      }),
    ).rejects.toThrow('Expected `beta.variants.types` to only include "variant"')
  })

  it('resolves types from plugin config', async () => {
    const types = {variant: {conditions: [{name: 'locale', values: ['en-US']}]}}
    const source = await createSourceFromConfig({
      projectId,
      dataset,
      plugins: [
        definePlugin({
          name: 'sanity/beta-variants-conditions',
          beta: {variants: {types}},
        })(),
      ],
    })

    expect(source.beta?.variants?.types).toEqual(types)
  })

  it('lets root config override plugin types', async () => {
    const pluginTypes = {variant: {conditions: [{name: 'audience', values: ['plugin']}]}}
    const source = await createSourceFromConfig({
      projectId,
      dataset,
      plugins: [
        definePlugin({
          name: 'sanity/beta-variants-conditions',
          beta: {variants: {types: pluginTypes}},
        })(),
      ],
      beta: {variants: {types: rootTypes}},
    })

    expect(source.beta?.variants?.types).toBe(rootTypes)
  })

  it('throws when a type key is invalid', async () => {
    await expect(
      createSourceFromConfig({
        projectId,
        dataset,
        beta: {
          variants: {
            types: {
              // @ts-expect-error invalid type key
              'Not a key': {label: 'Nope'},
            },
          },
        },
      }),
    ).rejects.toThrow('Expected `beta.variants.types` keys to match')
  })

  it('throws when type conditions are not an array or a function', async () => {
    await expect(
      createSourceFromConfig({
        projectId,
        dataset,
        beta: {
          variants: {
            types: {
              variant: {
                // @ts-expect-error should be an array or a function
                conditions: 'audience',
              },
            },
          },
        },
      }),
    ).rejects.toThrow(
      'Expected `beta.variants.types.variant.conditions` to be an array or a function, but received string',
    )
  })
})

describe('comments.legacy config', () => {
  const projectId = 'ppsg7ml5'
  const dataset = 'production'

  it('defaults comments.legacy to false on the workspace', async () => {
    const workspace = await createWorkspaceFromConfig({projectId, dataset})

    expect(workspace.comments.legacy).toBe(false)
  })

  it('resolves comments.legacy from root config', async () => {
    const workspace = await createWorkspaceFromConfig({
      projectId,
      dataset,
      comments: {legacy: true},
    })

    expect(workspace.comments.legacy).toBe(true)
  })

  it('throws when comments.legacy is not a boolean', async () => {
    await expect(
      createWorkspaceFromConfig({
        projectId,
        dataset,
        comments: {
          // @ts-expect-error should be a boolean
          legacy: 'yes',
        },
      }),
    ).rejects.toThrow('Expected `comments.legacy` to be a boolean, but received string')
  })

  it('ignores a leftover beta.comments.v2 flag', async () => {
    const workspace = await createWorkspaceFromConfig({
      projectId,
      dataset,
      beta: {
        comments: {v2: true},
      } as never,
    })

    expect(workspace.comments.legacy).toBe(false)
  })
})

describe('beta document group inventory config', () => {
  const projectId = 'ppsg7ml5'
  const dataset = 'production'

  it('defaults document group inventory to false', async () => {
    const source = await createSourceFromConfig({projectId, dataset})

    expect(source.beta?.documentGroupInventory?.enabled).toBe(false)
  })

  it('resolves document group inventory from root config', async () => {
    const source = await createSourceFromConfig({
      projectId,
      dataset,
      beta: {documentGroupInventory: {enabled: true}},
    })

    expect(source.beta?.documentGroupInventory?.enabled).toBe(true)
  })

  it('resolves document group inventory from plugin config', async () => {
    const source = await createSourceFromConfig({
      projectId,
      dataset,
      plugins: [
        definePlugin({
          name: 'sanity/beta-document-group-inventory',
          beta: {documentGroupInventory: {enabled: true}},
        })(),
      ],
    })

    expect(source.beta?.documentGroupInventory?.enabled).toBe(true)
  })

  it('lets root config override plugin document group inventory config', async () => {
    const source = await createSourceFromConfig({
      projectId,
      dataset,
      plugins: [
        definePlugin({
          name: 'sanity/beta-document-group-inventory',
          beta: {documentGroupInventory: {enabled: true}},
        })(),
      ],
      beta: {documentGroupInventory: {enabled: false}},
    })

    expect(source.beta?.documentGroupInventory?.enabled).toBe(false)
  })

  it('infers document group inventory when variants is enabled', async () => {
    const source = await createSourceFromConfig({
      projectId,
      dataset,
      beta: {variants: {enabled: true}},
    })

    expect(source.beta?.documentGroupInventory?.enabled).toBe(true)
  })

  it('cannot be switched off when variants is enabled', async () => {
    const source = await createSourceFromConfig({
      projectId,
      dataset,
      beta: {
        variants: {enabled: true},
        documentGroupInventory: {enabled: false},
      },
    })

    expect(source.beta?.documentGroupInventory?.enabled).toBe(true)
  })

  it('throws when document group inventory is not an object', async () => {
    await expect(
      createSourceFromConfig({
        projectId,
        dataset,
        beta: {
          // @ts-expect-error should be an object
          documentGroupInventory: 'enabled',
        },
      }),
    ).rejects.toThrow('Expected `beta.documentGroupInventory` to be an object, but received string')
  })

  it('throws when document group inventory enabled is not a boolean', async () => {
    await expect(
      createSourceFromConfig({
        projectId,
        dataset,
        beta: {
          documentGroupInventory: {
            // @ts-expect-error should be a boolean
            enabled: 'enabled',
          },
        },
      }),
    ).rejects.toThrow(
      'Expected `beta.documentGroupInventory.enabled` to be a boolean, but received string',
    )
  })

  it('throws when document group inventory enabled is invalid even if variants is enabled', async () => {
    await expect(
      createSourceFromConfig({
        projectId,
        dataset,
        beta: {
          variants: {enabled: true},
          documentGroupInventory: {
            // @ts-expect-error should be a boolean
            enabled: 'enabled',
          },
        },
      }),
    ).rejects.toThrow(
      'Expected `beta.documentGroupInventory.enabled` to be a boolean, but received string',
    )
  })
})

describe('document inspectors context', () => {
  const projectId = 'ppsg7ml5'
  const dataset = 'production'

  async function resolveInspectorsContext({beta}: Pick<PluginOptions, 'beta'>) {
    const received: Array<DocumentInspectorContext> = []
    const source = await createSourceFromConfig({
      projectId,
      dataset,
      beta,
      document: {
        inspectors: (prev, context) => {
          received.push(context)
          return prev
        },
      },
    })

    source.document.inspectors({documentType: 'article', documentId: 'someArticle'})

    return {source, context: received[0]}
  }

  it('receives the resolved beta config', async () => {
    const {source, context} = await resolveInspectorsContext({
      beta: {documentGroupInventory: {enabled: true}},
    })

    expect(context.beta).toBe(source.beta)
    expect(context.beta?.documentGroupInventory?.enabled).toBe(true)
  })

  it('receives resolved values rather than the raw beta config', async () => {
    const {context} = await resolveInspectorsContext({beta: {variants: {enabled: true}}})

    expect(context.beta?.documentGroupInventory?.enabled).toBe(true)
  })

  it('receives resolved defaults when no beta config is set', async () => {
    const {context} = await resolveInspectorsContext({})

    expect(context.beta?.documentGroupInventory?.enabled).toBe(false)
  })
})

describe('react activity mode config', () => {
  const projectId = 'ppsg7ml5'
  const dataset = 'production'

  it('defaults to true', async () => {
    const source = await createSourceFromConfig({projectId, dataset})

    expect(source.reactActivityMode.enabled).toBe(true)
  })

  it('opts out from the root config', async () => {
    const source = await createSourceFromConfig({
      projectId,
      dataset,
      reactActivityMode: {enabled: false},
    })

    expect(source.reactActivityMode.enabled).toBe(false)
  })

  it('opts out from plugin config', async () => {
    const source = await createSourceFromConfig({
      projectId,
      dataset,
      plugins: [
        definePlugin({
          name: 'sanity/react-activity-mode',
          reactActivityMode: {enabled: false},
        })(),
      ],
    })

    expect(source.reactActivityMode.enabled).toBe(false)
  })

  it('lets root config override a plugin opt-out', async () => {
    const source = await createSourceFromConfig({
      projectId,
      dataset,
      plugins: [
        definePlugin({
          name: 'sanity/react-activity-mode',
          reactActivityMode: {enabled: false},
        })(),
      ],
      reactActivityMode: {enabled: true},
    })

    expect(source.reactActivityMode.enabled).toBe(true)
  })

  it('lets root config override plugin config', async () => {
    const source = await createSourceFromConfig({
      projectId,
      dataset,
      plugins: [
        definePlugin({
          name: 'sanity/react-activity-mode',
          reactActivityMode: {enabled: true},
        })(),
      ],
      reactActivityMode: {enabled: false},
    })

    expect(source.reactActivityMode.enabled).toBe(false)
  })

  it('throws when the namespace is not an object', async () => {
    await expect(
      createSourceFromConfig({
        projectId,
        dataset,
        // @ts-expect-error should be an object
        reactActivityMode: true,
      }),
    ).rejects.toThrow('Expected `reactActivityMode` to be an object, but received boolean')
  })

  it('throws when enabled is not a boolean', async () => {
    await expect(
      createSourceFromConfig({
        projectId,
        dataset,
        reactActivityMode: {
          // @ts-expect-error should be a boolean
          enabled: 'yes',
        },
      }),
    ).rejects.toThrow('Expected `reactActivityMode.enabled` to be a boolean, but received string')
  })
})

describe('beta release background listeners config', () => {
  const projectId = 'ppsg7ml5'
  const dataset = 'production'

  it('defaults to false', async () => {
    const source = await createSourceFromConfig({projectId, dataset})

    expect(source.beta?.releaseBackgroundListeners?.enabled).toBe(false)
  })

  it('resolves from root config', async () => {
    const source = await createSourceFromConfig({
      projectId,
      dataset,
      beta: {releaseBackgroundListeners: {enabled: true}},
    })

    expect(source.beta?.releaseBackgroundListeners?.enabled).toBe(true)
  })

  it('resolves from plugin config', async () => {
    const source = await createSourceFromConfig({
      projectId,
      dataset,
      plugins: [
        definePlugin({
          name: 'sanity/beta-release-background-listeners',
          beta: {releaseBackgroundListeners: {enabled: true}},
        })(),
      ],
    })

    expect(source.beta?.releaseBackgroundListeners?.enabled).toBe(true)
  })

  it('lets root config override plugin config', async () => {
    const source = await createSourceFromConfig({
      projectId,
      dataset,
      plugins: [
        definePlugin({
          name: 'sanity/beta-release-background-listeners',
          beta: {releaseBackgroundListeners: {enabled: true}},
        })(),
      ],
      beta: {releaseBackgroundListeners: {enabled: false}},
    })

    expect(source.beta?.releaseBackgroundListeners?.enabled).toBe(false)
  })

  it('throws when the namespace is not an object', async () => {
    await expect(
      createSourceFromConfig({
        projectId,
        dataset,
        beta: {
          // @ts-expect-error should be an object
          releaseBackgroundListeners: true,
        },
      }),
    ).rejects.toThrow(
      'Expected `beta.releaseBackgroundListeners` to be an object, but received boolean',
    )
  })

  it('throws when enabled is not a boolean', async () => {
    await expect(
      createSourceFromConfig({
        projectId,
        dataset,
        beta: {
          releaseBackgroundListeners: {
            // @ts-expect-error should be a boolean
            enabled: 'yes',
          },
        },
      }),
    ).rejects.toThrow(
      'Expected `beta.releaseBackgroundListeners.enabled` to be a boolean, but received string',
    )
  })
})

describe('search strategy selection', () => {
  const projectId = 'ppsg7ml5'
  const dataset = 'production'

  it('sets a default strategy', async () => {
    const workspace = await createWorkspaceFromConfig({
      projectId,
      dataset,
    })

    expect(workspace.search.strategy).toBe('groq2024')
  })

  it('respects `strategy`', async () => {
    const workspaceA = await createWorkspaceFromConfig({
      projectId,
      dataset,
      search: {
        strategy: 'groq2024',
      },
    })

    expect(workspaceA.search.strategy).toBe('groq2024')

    const workspaceB = await createWorkspaceFromConfig({
      projectId,
      dataset,
      search: {
        strategy: 'groqLegacy',
      },
    })

    expect(workspaceB.search.strategy).toBe('groqLegacy')
  })

  it('can be composed with other configurations', async () => {
    const workspaceA = await createWorkspaceFromConfig({
      projectId,
      dataset,
      plugins: [
        getSearchOptionsPlugin({
          strategy: 'groq2024',
        }),
      ],
      search: {
        strategy: 'groqLegacy',
      },
    })

    expect(workspaceA.search.strategy).toBe('groqLegacy')

    const workspaceB = await createWorkspaceFromConfig({
      projectId,
      dataset,
      plugins: [
        getSearchOptionsPlugin({
          strategy: 'groqLegacy',
        }),
      ],
      search: {
        strategy: 'groq2024',
      },
    })

    expect(workspaceB.search.strategy).toBe('groq2024')
  })
})

describe('document comments config', () => {
  const projectId = 'ppsg7ml5'
  const dataset = 'production'

  it('resolves comments.enabled and does not expose unstable_comments', async () => {
    const source = await createSourceFromConfig({
      projectId,
      dataset,
      document: {
        comments: {
          enabled: false,
        },
      },
    })

    expect(source.document.comments.enabled({documentId: 'doc1', documentType: 'article'})).toBe(
      false,
    )
    expect(source.document).not.toHaveProperty('unstable_comments')
  })
})

function getSearchOptionsPlugin(options: PluginOptions['search']): PluginOptions {
  return definePlugin({
    name: 'sanity/search-options',
    search: options,
  })()
}
