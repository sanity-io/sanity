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
import {LocaleProvider} from '../../src/core/i18n/components/LocaleProvider'
import {AssetLimitUpsellProvider} from '../../src/core/limits/context/assets/AssetLimitUpsellProvider'
import {PerspectiveProvider} from '../../src/core/perspective/PerspectiveProvider'
import {ResourceCacheProvider} from '../../src/core/store/ResourceCacheProvider'
import {StudioAstryxRoot} from '../../src/core/studio/StudioThemeProvider'
import {WorkspaceProvider} from '../../src/core/studio/workspace'
import {UserColorManagerProvider} from '../../src/core/user-color/provider'
import {EMPTY_ARRAY} from '../../src/core/util/empty'
import {route} from '../../src/router/route'
import {RouterProvider} from '../../src/router/RouterProvider'
import {Pane} from '../../src/structure/components/pane/Pane'
import {PaneContent} from '../../src/structure/components/pane/PaneContent'
import {PaneLayout} from '../../src/structure/components/pane/PaneLayout'
import {structureUsEnglishLocaleBundle} from '../../src/structure/i18n'
import {changeConnectorRoot} from '../../src/structure/panes/document/document-layout/DocumentLayout.styles'
import {createMockSanityClient} from '../../test/mocks/mockSanityClient'
import {getMockWorkspace} from '../../test/testUtils/getMockWorkspaceFromConfig'

interface TestWrapperProps {
  children?: ReactNode
  betaFeatures?: WorkspaceOptions['beta']
  schemaTypes: SchemaTypeDefinition[]
  /**
   * Plugin locale bundles (e.g. presentation, variants) to load alongside the
   * structure bundle the wrapper always provides — mirrors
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
      // The wrapper renders structure chrome (Pane/PaneLayout), so structure
      // locale resources belong in the mock workspace by default.
      i18n: {bundles: [structureUsEnglishLocaleBundle, ...i18nBundles]},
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
  const [client] = useState(() => createMockSanityClient() as unknown as SanityClient)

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
  props: TestWrapperProps & {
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
      {/* The same nesting as `StudioProvider`: the scheme, then Astryx's root, then the `@sanity/ui` stack the studio still mounts next to it while components are ported */}
      <ColorSchemeProvider>
        <StudioAstryxRoot>
          <ThemeProvider theme={studioThemeConfig}>
            <ToastProvider>
              <LayerProvider>
                <WorkspaceProvider workspace={mockWorkspace}>
                  {/* The workspace locale, which also hands Astryx the studio's wording for its own strings (a dialog's close button) */}
                  <LocaleProvider>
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
                          </CopyPasteProvider>
                        </AssetLimitUpsellProvider>
                      </ResourceCacheProvider>
                    </ResourceProvider>
                  </LocaleProvider>
                </WorkspaceProvider>
              </LayerProvider>
            </ToastProvider>
          </ThemeProvider>
        </StudioAstryxRoot>
      </ColorSchemeProvider>
    </RouterProvider>
  )
}
