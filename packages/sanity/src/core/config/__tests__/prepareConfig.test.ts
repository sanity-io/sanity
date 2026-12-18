import {createClient, type RequestHandler} from '@sanity/client'
import {firstValueFrom, merge, of} from 'rxjs'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {type LocaleDefinition} from '../../i18n/types'
import {type AuthStore} from '../../store/auth/types'
import {getCollectedConfigWarnings} from '../configWarnings'
import {prepareConfig} from '../prepareConfig'
import {SchemaError} from '../SchemaError'
import {type WorkspaceOptions} from '../types'

// Minimum viable workspace for prepareConfig — avoids pulling in real
// schema/client resolution. projectId is randomized per test so the
// module-level warning dedupe doesn't bleed across cases.
function createWorkspace(overrides: Partial<WorkspaceOptions>): WorkspaceOptions {
  return {
    name: 'test',
    basePath: '/',
    projectId: `test-${Math.random().toString(36).slice(2)}`,
    dataset: 'test',
    ...overrides,
  }
}

describe('prepareConfig — divergent auth warning', () => {
  let consoleWarnSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    consoleWarnSpy.mockRestore()
  })

  it('warns when two workspaces for the same project declare different auth configs', () => {
    const projectId = `divergent-${Math.random().toString(36).slice(2)}`
    const warningsBefore = getCollectedConfigWarnings().length

    prepareConfig([
      createWorkspace({
        name: 'cookie-workspace',
        projectId,
        basePath: '/cookie',
        auth: {loginMethod: 'cookie'},
      }),
      createWorkspace({
        name: 'token-workspace',
        projectId,
        basePath: '/token',
        auth: {loginMethod: 'token'},
      }),
    ])

    const newWarnings = getCollectedConfigWarnings().slice(warningsBefore)
    const authWarning = newWarnings.find(
      (w) => w.type === 'project-auth-divergence' && w.projectId === projectId,
    )
    expect(authWarning).toBeDefined()
    expect(authWarning?.groups).toEqual(
      expect.arrayContaining([['cookie-workspace'], ['token-workspace']]),
    )
    expect(consoleWarnSpy).toHaveBeenCalledWith(
      expect.stringContaining(`Workspaces for project "${projectId}" declare different`),
    )
  })

  it('does not warn when two workspaces for the same project declare identical auth configs', () => {
    const projectId = `identical-${Math.random().toString(36).slice(2)}`
    const warningsBefore = getCollectedConfigWarnings().length

    prepareConfig([
      createWorkspace({
        name: 'w1',
        projectId,
        basePath: '/w1',
        auth: {loginMethod: 'cookie'},
      }),
      createWorkspace({
        name: 'w2',
        projectId,
        basePath: '/w2',
        auth: {loginMethod: 'cookie'},
      }),
    ])

    const newWarnings = getCollectedConfigWarnings().slice(warningsBefore)
    const authWarning = newWarnings.find(
      (w) => w.type === 'project-auth-divergence' && w.projectId === projectId,
    )
    expect(authWarning).toBeUndefined()
    expect(consoleWarnSpy).not.toHaveBeenCalledWith(
      expect.stringContaining(`Workspaces for project "${projectId}" declare different`),
    )
  })

  it('does not warn when workspaces for different projects each have their own auth config', () => {
    const projectA = `projA-${Math.random().toString(36).slice(2)}`
    const projectB = `projB-${Math.random().toString(36).slice(2)}`
    const warningsBefore = getCollectedConfigWarnings().length

    prepareConfig([
      createWorkspace({
        name: 'a',
        projectId: projectA,
        basePath: '/a',
        auth: {loginMethod: 'cookie'},
      }),
      createWorkspace({
        name: 'b',
        projectId: projectB,
        basePath: '/b',
        auth: {loginMethod: 'token'},
      }),
    ])

    const newWarnings = getCollectedConfigWarnings().slice(warningsBefore)
    const authWarning = newWarnings.find(
      (w) =>
        w.type === 'project-auth-divergence' &&
        (w.projectId === projectA || w.projectId === projectB),
    )
    expect(authWarning).toBeUndefined()
  })

  it('does not warn when only one workspace is configured for a project', () => {
    const projectId = `single-${Math.random().toString(36).slice(2)}`
    const warningsBefore = getCollectedConfigWarnings().length

    prepareConfig([
      createWorkspace({
        name: 'solo',
        projectId,
        basePath: '/',
        auth: {loginMethod: 'cookie'},
      }),
    ])

    const newWarnings = getCollectedConfigWarnings().slice(warningsBefore)
    const authWarning = newWarnings.find(
      (w) => w.type === 'project-auth-divergence' && w.projectId === projectId,
    )
    expect(authWarning).toBeUndefined()
  })

  it('does not warn when two workspaces declare the same auth config with different property order', () => {
    // AuthConfig is fingerprinted via a canonical (key-sorted) hash so that
    // `{loginMethod: 'cookie', redirectOnSingle: true}` and
    // `{redirectOnSingle: true, loginMethod: 'cookie'}` compare equal —
    // property declaration order and autoformatter reordering must not
    // produce false positives.
    const projectId = `order-${Math.random().toString(36).slice(2)}`
    const warningsBefore = getCollectedConfigWarnings().length

    prepareConfig([
      createWorkspace({
        name: 'w1',
        projectId,
        basePath: '/w1',
        auth: {loginMethod: 'cookie', redirectOnSingle: true},
      }),
      createWorkspace({
        name: 'w2',
        projectId,
        basePath: '/w2',
        auth: {redirectOnSingle: true, loginMethod: 'cookie'},
      }),
    ])

    const newWarnings = getCollectedConfigWarnings().slice(warningsBefore)
    const authWarning = newWarnings.find(
      (w) => w.type === 'project-auth-divergence' && w.projectId === projectId,
    )
    expect(authWarning).toBeUndefined()
  })
})

describe('prepareConfig — workspace hidden property', () => {
  it('preserves a boolean `hidden` value on the workspace summary', () => {
    const {workspaces} = prepareConfig([
      createWorkspace({name: 'visible', basePath: '/visible', hidden: false}),
      createWorkspace({name: 'hidden-bool', basePath: '/hidden-bool', hidden: true}),
    ])

    expect(workspaces.find((w) => w.name === 'visible')?.hidden).toBe(false)
    expect(workspaces.find((w) => w.name === 'hidden-bool')?.hidden).toBe(true)
  })

  it('preserves a function-based `hidden` callback on the workspace summary', () => {
    const hidden = vi.fn(() => true)

    const {workspaces} = prepareConfig([
      createWorkspace({name: 'callback', basePath: '/callback', hidden}),
    ])

    expect(workspaces.find((w) => w.name === 'callback')?.hidden).toBe(hidden)
  })
})

describe('prepareConfig — lazy i18n resolution', () => {
  it('exposes the workspace i18next instance lazily with the configured locale', () => {
    const locales = vi.fn((previous: LocaleDefinition[]) => [
      ...previous,
      {
        id: 'nb-NO',
        title: 'Norsk',
        weekInfo: {firstDay: 1 as const, weekend: [6, 7] as (1 | 2 | 3 | 4 | 5 | 6 | 7)[]},
      },
    ])
    const {workspaces} = prepareConfig(createWorkspace({i18n: {locales}}))

    expect(locales).not.toHaveBeenCalled()

    const i18next = workspaces[0].i18next
    expect(locales).toHaveBeenCalledOnce()
    expect(workspaces[0].i18next).toBe(i18next)
    expect(i18next.options.supportedLngs).toEqual(expect.arrayContaining(['en-US', 'nb-NO']))
  })

  it('initializes workspace i18n only on first access without initializing sibling workspaces', () => {
    const firstLocales = vi.fn((previous: LocaleDefinition[]) => previous)
    const secondLocales = vi.fn((previous: LocaleDefinition[]) => previous)
    const {workspaces} = prepareConfig([
      createWorkspace({name: 'first', basePath: '/first', i18n: {locales: firstLocales}}),
      createWorkspace({name: 'second', basePath: '/second', i18n: {locales: secondLocales}}),
    ])

    expect(firstLocales).not.toHaveBeenCalled()
    expect(secondLocales).not.toHaveBeenCalled()

    const i18n = workspaces[0].i18n
    expect(firstLocales).toHaveBeenCalledOnce()
    expect(workspaces[0].i18n).toBe(i18n)
    expect(firstLocales).toHaveBeenCalledOnce()
    expect(secondLocales).not.toHaveBeenCalled()
  })

  it('defers and memoizes i18n configuration errors', () => {
    const locales = vi.fn(() => {
      throw new Error('invalid locale config')
    })
    const {workspaces} = prepareConfig(createWorkspace({i18n: {locales}}))

    expect(locales).not.toHaveBeenCalled()
    expect(() => workspaces[0].i18n).toThrow('invalid locale config')
    expect(() => workspaces[0].i18n).toThrow('invalid locale config')
    expect(locales).toHaveBeenCalledOnce()
  })
})

describe('prepareConfig — studio request handler', () => {
  it('passes the handler to a custom client factory', () => {
    const requestHandler: RequestHandler = (request, next) => next(request)
    const clientFactory = vi.fn(createClient)

    prepareConfig(createWorkspace({unstable_clientFactory: clientFactory}), {
      createStudioRequestHandler: () => requestHandler,
    })

    expect(clientFactory).toHaveBeenCalled()
    for (const [config] of clientFactory.mock.calls) {
      expect(config.requestHandler).toBe(requestHandler)
    }
  })

  it('gives the handler of each client the auth store that created it', () => {
    const projectId = `test-${Math.random().toString(36).slice(2)}`
    const authStoreGetters: Array<() => unknown> = []

    const {workspaces} = prepareConfig(
      [
        createWorkspace({name: 'cookie', basePath: '/cookie', projectId}),
        createWorkspace({
          name: 'token',
          basePath: '/token',
          projectId,
          auth: {loginMethod: 'token'},
        }),
      ],
      {
        createStudioRequestHandler: (_getClient, getAuthStore) => {
          if (getAuthStore) authStoreGetters.push(getAuthStore)
          return (request, next) => next(request)
        },
      },
    )

    expect(authStoreGetters.length).toBeGreaterThan(0)
    expect(new Set(authStoreGetters.map((getAuthStore) => getAuthStore()))).toEqual(
      new Set(workspaces.map((workspace) => workspace.auth)),
    )
  })

  it('installs the studio request handler on clients from a pre-built AuthStore', async () => {
    const order: string[] = []
    const existingHandler: RequestHandler = (request, next) => {
      order.push('existing')
      return next(request)
    }
    const studioHandler: RequestHandler = (request, next) => {
      order.push('studio')
      return next(request)
    }

    const baseClient = createClient({
      projectId: 'prebuilt',
      dataset: 'test',
      apiVersion: '2024-08-27',
      useCdn: false,
      requestHandler: existingHandler,
    })

    const customAuthStore: AuthStore = {
      state: of({
        authenticated: true,
        client: baseClient,
        currentUser: null,
      }),
      logout: async () => {},
      token: of(null),
      LoginComponent: () => null,
    }

    const authStoreGetters: Array<() => unknown> = []
    const {workspaces} = prepareConfig(
      createWorkspace({projectId: 'prebuilt', auth: customAuthStore}),
      {
        createStudioRequestHandler: (_getClient, getAuthStore) => {
          if (getAuthStore) authStoreGetters.push(getAuthStore)
          return studioHandler
        },
      },
    )

    // Direct `auth.state.client` consumers (preloads, manifest registration, etc.)
    // must get the wrapped client too, not only `resolveWorkspace`.
    const directState = await firstValueFrom(workspaces[0].auth.state)
    const directHandler = directState.client.config().requestHandler
    expect(directHandler).toBeDefined()
    order.length = 0
    await directHandler!(
      {url: 'https://prebuilt.api.sanity.io/v2024-08-27/users/me'},
      async () => 'ok',
    )
    expect(order).toEqual(['studio', 'existing'])

    const resolved = await firstValueFrom(workspaces[0].workspace$)
    const resolvedClient = resolved.getClient({apiVersion: '2024-08-27'})
    const handler = resolvedClient.config().requestHandler
    expect(handler).toBeDefined()

    order.length = 0
    await handler!({url: 'https://prebuilt.api.sanity.io/v2024-08-27/users/me'}, async () => 'ok')
    expect(order).toEqual(['studio', 'existing'])
    expect(authStoreGetters.map((get) => get())).toEqual([workspaces[0].auth])
  })

  it('gives workspaces that share a pre-built AuthStore one wrapped store', () => {
    const studioHandler: RequestHandler = (request, next) => next(request)
    const sharedAuthStore: AuthStore = {
      state: of({
        authenticated: true,
        client: createClient({
          projectId: 'shared',
          dataset: 'test',
          apiVersion: '2024-08-27',
          useCdn: false,
        }),
        currentUser: null,
      }),
      logout: async () => {},
      token: of(null),
      LoginComponent: () => null,
    }

    const {workspaces} = prepareConfig(
      [
        createWorkspace({
          name: 'first',
          basePath: '/first',
          projectId: 'shared',
          dataset: 'first',
          auth: sharedAuthStore,
        }),
        createWorkspace({
          name: 'second',
          basePath: '/second',
          projectId: 'shared',
          dataset: 'second',
          auth: sharedAuthStore,
        }),
      ],
      {createStudioRequestHandler: () => studioHandler},
    )

    expect(workspaces[0].auth).toBe(workspaces[1].auth)
  })

  it('keeps wrapped pre-built AuthStore identity across repeated prepareConfig calls for a single-workspace config', () => {
    const createStudioRequestHandler = (): RequestHandler => (request, next) => next(request)
    const customAuthStore: AuthStore = {
      state: of({
        authenticated: true,
        client: createClient({
          projectId: 'single',
          dataset: 'test',
          apiVersion: '2024-08-27',
          useCdn: false,
        }),
        currentUser: null,
      }),
      logout: async () => {},
      token: of(null),
      LoginComponent: () => null,
    }
    const singleConfig = createWorkspace({projectId: 'single', auth: customAuthStore})

    const first = prepareConfig(singleConfig, {createStudioRequestHandler})
    const second = prepareConfig(singleConfig, {createStudioRequestHandler})

    expect(first.workspaces[0].auth).toBe(second.workspaces[0].auth)
  })

  it('uses the new studio request handler when a multi-workspace config is re-prepared after remount', async () => {
    const seen: string[] = []
    const makeHandler = (label: string) => (): RequestHandler => (request, next) => {
      seen.push(label)
      return next(request)
    }
    const sharedAuthStore: AuthStore = {
      state: of({
        authenticated: true,
        client: createClient({
          projectId: 'remount',
          dataset: 'test',
          apiVersion: '2024-08-27',
          useCdn: false,
        }),
        currentUser: null,
      }),
      logout: async () => {},
      token: of(null),
      LoginComponent: () => null,
    }
    const config = [
      createWorkspace({
        name: 'first',
        basePath: '/first',
        projectId: 'remount',
        dataset: 'first',
        auth: sharedAuthStore,
      }),
      createWorkspace({
        name: 'second',
        basePath: '/second',
        projectId: 'remount',
        dataset: 'second',
        auth: sharedAuthStore,
      }),
    ]

    const firstMount = prepareConfig(config, {createStudioRequestHandler: makeHandler('mount-1')})
    const secondMount = prepareConfig(config, {createStudioRequestHandler: makeHandler('mount-2')})

    expect(secondMount.workspaces[0].auth).not.toBe(firstMount.workspaces[0].auth)
    const state = await firstValueFrom(secondMount.workspaces[0].auth.state)
    await state.client.config().requestHandler!(
      {url: 'https://remount.api.sanity.io/v2024-08-27/users/me'},
      async () => 'ok',
    )
    expect(seen).toEqual(['mount-2'])
  })

  it('preserves instance methods with private fields on class-based pre-built AuthStores', async () => {
    class ClassAuthStore implements AuthStore {
      #loggedOut = false
      #callbackHandled = false
      state = of({
        authenticated: true,
        client: createClient({
          projectId: 'class-store',
          dataset: 'test',
          apiVersion: '2024-08-27',
          useCdn: false,
        }),
        currentUser: null,
      })
      async logout() {
        this.#loggedOut = true
      }
      async handleCallbackUrl() {
        this.#callbackHandled = true
        return {
          loginMethod: 'cookie' as const,
          flow: 'already-authenticated' as const,
          success: true,
          durationMs: 0,
        }
      }
      get status() {
        return {loggedOut: this.#loggedOut, callbackHandled: this.#callbackHandled}
      }
    }

    const store = new ClassAuthStore()
    const {workspaces} = prepareConfig(createWorkspace({projectId: 'class-store', auth: store}), {
      createStudioRequestHandler: () => (request, next) => next(request),
    })

    await workspaces[0].auth.logout?.({reason: 'session-expired'})
    await workspaces[0].auth.handleCallbackUrl?.()
    expect(store.status).toEqual({loggedOut: true, callbackHandled: true})
  })
})

describe('prepareConfig — schema error context', () => {
  // Mirrors the reported failure: a field pointing at a type that only exists
  // in a sibling workspace, which crashes the studio at runtime.
  const brokenSchemaTypes = [
    {
      type: 'document',
      name: 'mediaGalleryItem',
      fields: [{name: 'article', type: 'reference', to: [{type: 'article'}]}],
    },
  ]

  async function captureSchemaError(workspaces: WorkspaceOptions[]): Promise<SchemaError> {
    const {workspaces: prepared} = prepareConfig(workspaces)
    const error = await firstValueFrom(merge(...prepared.map(({workspace$}) => workspace$))).catch(
      (err: unknown) => err,
    )
    expect(error).toBeInstanceOf(SchemaError)
    return error as SchemaError
  }

  it('compiles the schema when the workspace is resolved, not when the config is prepared', () => {
    expect(() =>
      prepareConfig([createWorkspace({name: 'broken', schema: {types: brokenSchemaTypes}})]),
    ).not.toThrow()
  })

  it('names the workspace, project and dataset that failed to compile', async () => {
    const error = await captureSchemaError([
      createWorkspace({
        name: 'healthy',
        basePath: '/healthy',
        schema: {types: []},
      }),
      createWorkspace({
        name: 'broken',
        basePath: '/broken',
        projectId: 'riot',
        dataset: 'live',
        schema: {types: brokenSchemaTypes},
      }),
    ])

    expect(error.context).toEqual({
      workspaceName: 'broken',
      projectId: 'riot',
      dataset: 'live',
    })
  })

  it('falls back to "default" for an unnamed workspace', async () => {
    const error = await captureSchemaError([
      {
        basePath: '/',
        projectId: 'riot',
        dataset: 'live',
        schema: {types: brokenSchemaTypes},
      } as WorkspaceOptions,
    ])

    expect(error.context).toEqual({
      workspaceName: 'default',
      projectId: 'riot',
      dataset: 'live',
    })
  })
})

describe('prepareConfig — auth.experimental_oauth', () => {
  it('uses the OAuth auth store for a workspace that sets it', () => {
    const {workspaces} = prepareConfig(
      createWorkspace({auth: {experimental_oauth: {clientId: 'oc-test-client'}}}),
    )

    expect(workspaces[0].auth.LoginComponent?.name).toBe('OAuthLoginComponent')
  })

  it('keeps the provider login for a workspace that does not', () => {
    const {workspaces} = prepareConfig(createWorkspace({auth: {loginMethod: 'token'}}))

    expect(workspaces[0].auth.LoginComponent?.name).not.toBe('OAuthLoginComponent')
  })

  it('does not warn about divergent auth for an OAuth workspace of the same project', () => {
    const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const projectId = `oauth-${Math.random().toString(36).slice(2)}`
    const warningsBefore = getCollectedConfigWarnings().length

    prepareConfig([
      createWorkspace({
        name: 'token-workspace',
        projectId,
        basePath: '/token',
        auth: {loginMethod: 'token'},
      }),
      createWorkspace({
        name: 'oauth-workspace',
        projectId,
        basePath: '/oauth',
        auth: {experimental_oauth: {clientId: 'oc-test-client'}},
      }),
    ])

    const newWarnings = getCollectedConfigWarnings().slice(warningsBefore)
    expect(
      newWarnings.find((w) => w.type === 'project-auth-divergence' && w.projectId === projectId),
    ).toBeUndefined()
    consoleWarnSpy.mockRestore()
  })
})
