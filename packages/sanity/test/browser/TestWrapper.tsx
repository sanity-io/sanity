import {type SanityClient} from '@sanity/client'
import {ResourceProvider} from '@sanity/sdk-react'
import {Card, LayerProvider, ThemeProvider} from '@sanity/ui'
import {buildTheme, type RootTheme} from '@sanity/ui/theme'
import {ToastProvider} from '@sanity/ui/toast'
import {clsx} from 'clsx'
import memoize from 'lodash-es/memoize.js'
import noop from 'lodash-es/noop.js'
import {type ComponentProps, type ReactNode, Suspense, use, useState} from 'react'
import {
  defineConfig,
  type PluginOptions,
  type SchemaTypeDefinition,
  type SingleWorkspace,
  type WorkspaceOptions,
  CopyPasteProvider,
} from 'sanity'
import {ColorSchemeProvider} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver'
import {type LocaleResourceBundle} from 'sanity/i18n'

import {ChangeConnectorRoot} from '../../src/core/changeIndicators/overlay/ChangeConnectorRoot'
import {AssetLimitUpsellProvider} from '../../src/core/limits/context/assets/AssetLimitUpsellProvider'
import {PerspectiveProvider} from '../../src/core/perspective/PerspectiveProvider'
import {ResourceCacheProvider} from '../../src/core/store/ResourceCacheProvider'
import {WorkspaceProvider} from '../../src/core/studio/workspace'
import {UserColorManagerProvider} from '../../src/core/user-color/provider'
import {EMPTY_ARRAY} from '../../src/core/util/empty'
import {changeConnectorRoot} from '../../src/document-editor/layout/DocumentEditorLayout.css'
import {route} from '../../src/router/route'
import {RouterProvider} from '../../src/router/RouterProvider'
import {Pane} from '../../src/structure/components/pane/Pane'
import {PaneContent} from '../../src/structure/components/pane/PaneContent'
import {PaneLayout} from '../../src/structure/components/pane/PaneLayout'
import {structureUsEnglishLocaleBundle} from '../../src/structure/i18n'
import {createMockSanityClient} from '../../test/mocks/mockSanityClient'
import {getMockWorkspace} from '../../test/testUtils/getMockWorkspaceFromConfig'

interface TestWrapperProps {
  children?: ReactNode
  /**
   * The client of the mock workspace. Defaults to a mock client that answers every fetch with
   * `null`. Tests that load documents pass one with richer answers.
   */
  client?: ReturnType<typeof createMockSanityClient>
  betaFeatures?: WorkspaceOptions['beta']
  schemaTypes: SchemaTypeDefinition[]
  /**
   * Plugin locale bundles (e.g. presentation, variants) to load alongside the
   * structure and document editor bundles the wrapper always provides — mirrors
   * `createTestProvider({resources})`.
   */
  i18nBundles?: LocaleResourceBundle[]
  /**
   * Plugins for the mock workspace, e.g. one that registers Components API middleware
   * (`form.components`, `studio.components`) the test wants exercised.
   */
  plugins?: PluginOptions[]
  /** Root options for the mock workspace, e.g. `tools` or a root-only flag such as `tasks` */
  workspaceOptions?: Partial<WorkspaceOptions>
}
const studioThemeConfig: RootTheme = buildTheme()

function StyledChangeConnectorRoot(props: ComponentProps<typeof ChangeConnectorRoot>) {
  const {className, ...restProps} = props

  return <ChangeConnectorRoot {...restProps} className={clsx(changeConnectorRoot, className)} />
}

// Include intent routes so always-mounted Menu content (e.g. reference
// "Open in new tab" IntentLinks kept mounted by @sanity/ui Activity) can
// resolve hrefs without throwing during render.
const router = route.create('/', [route.intents('/intent')])
const getCachedMockWorkspace = memoize(
  (
    client: SanityClient,
    schemaTypes: SchemaTypeDefinition[],
    betaFeatures: WorkspaceOptions['beta'] | undefined,
    i18nBundles: LocaleResourceBundle[] = EMPTY_ARRAY,
    plugins: PluginOptions[] = EMPTY_ARRAY,
    workspaceOptions?: Partial<WorkspaceOptions>,
  ) => {
    const config = defineConfig({
      ...workspaceOptions,
      name: 'default',
      projectId: 'test',
      dataset: 'test',
      plugins,
      schema: {
        types: schemaTypes,
      },
      // The wrapper renders structure chrome (Pane/PaneLayout), so the bundle that
      // `structureTool()` registers belongs in the mock workspace by default.
      i18n: {
        bundles: [structureUsEnglishLocaleBundle, ...i18nBundles],
      },
      ...(betaFeatures ? {beta: betaFeatures} : {}),
    }) as SingleWorkspace

    return getMockWorkspace({client, config})
  },
)

/**
 * Wraps tests in the providers they need to run successfully, with a mock
 * Sanity client and a mock workspace.
 */
export const TestWrapper = (props: TestWrapperProps): React.JSX.Element | null => {
  const {children, schemaTypes, betaFeatures, i18nBundles, plugins, workspaceOptions} = props
  const [client] = useState(
    () => (props.client ?? createMockSanityClient()) as unknown as SanityClient,
  )

  return (
    <Suspense fallback={null}>
      <TestWrapperContents
        client={client}
        schemaTypes={schemaTypes}
        betaFeatures={betaFeatures}
        i18nBundles={i18nBundles}
        plugins={plugins}
        workspaceOptions={workspaceOptions}
      >
        {children}
      </TestWrapperContents>
    </Suspense>
  )
}

const TestWrapperContents = (
  props: Omit<TestWrapperProps, 'client'> & {
    client: SanityClient
  },
): React.JSX.Element | null => {
  const {children, schemaTypes, betaFeatures, i18nBundles, plugins, workspaceOptions, client} =
    props
  const mockWorkspace = use(
    getCachedMockWorkspace(
      client,
      schemaTypes,
      betaFeatures,
      i18nBundles,
      plugins,
      workspaceOptions,
    ),
  )

  if (!mockWorkspace) {
    return null
  }

  return (
    <RouterProvider router={router} state={{}} onNavigate={noop}>
      <ThemeProvider theme={studioThemeConfig}>
        <ToastProvider>
          <LayerProvider>
            <WorkspaceProvider workspace={mockWorkspace}>
              {/* The App SDK instance WorkspaceLoader mounts for the Studio's primary workspace */}
              <ResourceProvider
                projectId={mockWorkspace.projectId}
                dataset={mockWorkspace.dataset}
                requestTagPrefix="studio"
                fallback={null}
              >
                <ResourceCacheProvider>
                  <AssetLimitUpsellProvider>
                    <CopyPasteProvider>
                      <ColorSchemeProvider>
                        <UserColorManagerProvider>
                          <StyledChangeConnectorRoot
                            isReviewChangesOpen={false}
                            onOpenReviewChanges={noop}
                            onSetFocus={noop}
                          >
                            <PerspectiveProvider
                              selectedPerspectiveName={undefined}
                              excludedPerspectives={EMPTY_ARRAY}
                            >
                              <PaneLayout height="fill">
                                <Pane id="test-pane">
                                  <PaneContent>
                                    <Card padding={3}>{children}</Card>
                                  </PaneContent>
                                </Pane>
                              </PaneLayout>
                            </PerspectiveProvider>
                          </StyledChangeConnectorRoot>
                        </UserColorManagerProvider>
                      </ColorSchemeProvider>
                    </CopyPasteProvider>
                  </AssetLimitUpsellProvider>
                </ResourceCacheProvider>
              </ResourceProvider>
            </WorkspaceProvider>
          </LayerProvider>
        </ToastProvider>
      </ThemeProvider>
    </RouterProvider>
  )
}
