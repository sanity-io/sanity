import {type SanityClient} from '@sanity/client'
import {LayerProvider, studioTheme, ThemeProvider} from '@sanity/ui'
import {ToastProvider} from '@sanity/ui/toast'
import {createMemoryHistory} from 'history'
import noop from 'lodash-es/noop.js'
import {type ComponentType, type PropsWithChildren} from 'react'
import {AddonDatasetContext, PerspectiveContext, UserColorManagerContext} from 'sanity/_singletons'
import {vi} from 'vitest'

import {ResolvedPanesProvider} from '../../src/_singletons/context/ResolvedPanesContext'
import {type SingleWorkspace, type WorkspaceSummary} from '../../src/core/config/types'
import type * as UpsellDataModule from '../../src/core/hooks/useUpsellData'
import {studioDefaultLocaleResources} from '../../src/core/i18n/bundles/studio'
import {LocaleProviderBase} from '../../src/core/i18n/components/LocaleProvider'
import {prepareI18n} from '../../src/core/i18n/i18nConfig'
import {usEnglishLocale} from '../../src/core/i18n/locales'
import {type LocaleResourceBundle} from '../../src/core/i18n/types'
import {AssetLimitUpsellProvider} from '../../src/core/limits/context/assets/AssetLimitUpsellProvider'
import {DocumentLimitUpsellProvider} from '../../src/core/limits/context/documents/DocumentLimitUpsellProvider'
import {perspectiveContextValueMock} from '../../src/core/perspective/__mocks__/usePerspective.mock'
import {ResourceCacheProvider} from '../../src/core/store/ResourceCacheProvider'
import {ActiveWorkspaceMatcherProvider} from '../../src/core/studio/activeWorkspaceMatcher/ActiveWorkspaceMatcherProvider'
import {CopyPasteProvider} from '../../src/core/studio/copyPaste/CopyPasteProvider'
import {type UpsellData, type UpsellDataResult} from '../../src/core/studio/upsell/types'
import {WorkspaceProvider} from '../../src/core/studio/workspace'
import {createUserColorManager} from '../../src/core/user-color/manager'
import {
  KitRoot,
  LayerProvider as KitLayerProvider,
  ToastProvider as KitToastProvider,
} from '../../src/kit'
import {route} from '../../src/router/route'
import {RouterProvider} from '../../src/router/RouterProvider'
import {type Panes} from '../../src/structure/structureResolvers/useResolvedPanes'
import {getMockWorkspace} from './getMockWorkspaceFromConfig'

// Mock the useUpsellData hook to prevent API calls in tests. With no fallback the observable
// answers at once with "no data"; a fallback is answered as that data. Each observable is cached
// by identity, like the real hook's memoized one: react-rx caches by observable identity, so a
// fresh observable per render would resubscribe on every commit.
vi.mock('../../src/core/hooks/useUpsellData', async (importOriginal) => {
  const original = await importOriginal<typeof UpsellDataModule>()
  // `vi.mock` factories are hoisted above this module's imports, so the module is loaded here
  const {of} = await import('rxjs')
  const upsellData$ = of<UpsellDataResult>({upsellData: null, hasError: false})
  // A disabled request settles with its fallback. Cache by the fallback's identity so a stable
  // fixture keeps one observable, the same way the real hook memoizes it.
  const fallbacks = new WeakMap<UpsellData, typeof upsellData$>()
  const telemetryLogs = {
    dialogViewed: vi.fn(),
    dialogDismissed: vi.fn(),
    dialogPrimaryClicked: vi.fn(),
    dialogSecondaryClicked: vi.fn(),
    panelViewed: vi.fn(),
    panelDismissed: vi.fn(),
    panelPrimaryClicked: vi.fn(),
    panelSecondaryClicked: vi.fn(),
  }
  return {
    ...original,
    useUpsellData: vi.fn((options?: {fallbackData?: UpsellData}) => {
      const fallbackData = options?.fallbackData
      if (!fallbackData) return {upsellData$, telemetryLogs}
      let fallback$ = fallbacks.get(fallbackData)
      if (!fallback$) {
        fallback$ = of<UpsellDataResult>({upsellData: fallbackData, hasError: false})
        fallbacks.set(fallbackData, fallback$)
      }
      return {upsellData$: fallback$, telemetryLogs}
    }),
  }
})

export interface TestProviderOptions {
  config?: Partial<SingleWorkspace>
  client?: SanityClient
  resources?: LocaleResourceBundle[]
}

export async function createTestProvider({
  client,
  config,
  resources = [studioDefaultLocaleResources],
}: TestProviderOptions = {}) {
  const workspace = await getMockWorkspace({client, config})

  const resolvedPanes: Panes = {
    paneDataItems: [],
    routerPanes: [],
    resolvedPanes: [],
    maximizedPane: null,
    setMaximizedPane: noop,
  }

  const locales = [usEnglishLocale]
  const {i18next} = prepareI18n({
    projectId: 'test',
    dataset: 'test',
    name: 'test',
    i18n: {bundles: resources},
  })

  // Include intent routes so always-mounted Menu content can resolve IntentLinks.
  const router = route.create('/', [route.intents('/intent')])

  await i18next.init()
  // `prepareI18n` starts an `init()` of its own; a second `init()` resolves as soon as that one is
  // in flight, before lazily loaded bundles (the studio strings, the structure bundle) have
  // arrived, so wait for every configured namespace explicitly. Otherwise the first render under
  // `LocaleProviderBase` suspends and synchronous assertions see the loading fallback.
  await i18next.loadNamespaces(i18next.options.ns as string[])

  const routerState = {}
  const activeWorkspace = {
    name: workspace.name,
    projectId: workspace.projectId,
    dataset: workspace.dataset,
  } as WorkspaceSummary
  const history = createMemoryHistory()
  // Kit tooltips and popovers mount their content while closed, so a presence avatar in one needs
  // the colour manager before anything is open
  const userColorManager = createUserColorManager({scheme: 'light'})
  const addonDatasetContextValue = {
    createAddonDataset: async () => Promise.resolve(null),
    isCreatingDataset: false,
    client: null,
    ready: true,
    error: null,
  }

  const TestProvider: ComponentType<PropsWithChildren> = ({children}) => (
    <RouterProvider router={router} state={routerState} onNavigate={noop}>
      {/* oxlint-disable-next-line no-deprecated -- will fix in follow up PR */}
      <ThemeProvider theme={studioTheme}>
        <KitRoot style={{display: 'contents'}}>
          <LocaleProviderBase
            locales={locales}
            i18next={i18next}
            projectId="test"
            workspaceName="test"
          >
            <ResourceCacheProvider>
              <ToastProvider>
                <LayerProvider>
                  <KitToastProvider>
                    <KitLayerProvider>
                      <UserColorManagerContext.Provider value={userColorManager}>
                        <WorkspaceProvider workspace={workspace}>
                          <ActiveWorkspaceMatcherProvider
                            activeWorkspace={activeWorkspace}
                            setActiveWorkspace={noop}
                            history={history}
                          >
                            <ResolvedPanesProvider value={resolvedPanes}>
                              <CopyPasteProvider>
                                <ResourceCacheProvider>
                                  <AddonDatasetContext.Provider value={addonDatasetContextValue}>
                                    <PerspectiveContext.Provider
                                      value={perspectiveContextValueMock}
                                    >
                                      <DocumentLimitUpsellProvider>
                                        <AssetLimitUpsellProvider>
                                          {children}
                                        </AssetLimitUpsellProvider>
                                      </DocumentLimitUpsellProvider>
                                    </PerspectiveContext.Provider>
                                  </AddonDatasetContext.Provider>
                                </ResourceCacheProvider>
                              </CopyPasteProvider>
                            </ResolvedPanesProvider>
                          </ActiveWorkspaceMatcherProvider>
                        </WorkspaceProvider>
                      </UserColorManagerContext.Provider>
                    </KitLayerProvider>
                  </KitToastProvider>
                </LayerProvider>
              </ToastProvider>
            </ResourceCacheProvider>
          </LocaleProviderBase>
        </KitRoot>
      </ThemeProvider>
    </RouterProvider>
  )

  return TestProvider
}
