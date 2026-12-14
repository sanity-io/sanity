import {ActiveWorkspaceMatcherContext} from 'sanity/_singletons'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'

import {getMockWorkspace} from '../../../../test/testUtils/getMockWorkspaceFromConfig'
/* oxlint-disable no-deprecated -- the legacy theme is deprecated, and these tests keep it working as on v6 */
import {Card, Text} from '../../../ui-kit'
import {type WorkspaceSummary} from '../../config/types'
import {buildLegacyTheme} from '../../theme/_legacy/theme'
import {type StudioTheme} from '../../theme/types'
import {ColorSchemeProvider, useColorSchemeSetValue, useColorSchemeValue} from '../colorScheme'
import {GlobalStyle} from '../GlobalStyle'
import {StudioThemeProvider} from '../StudioThemeProvider'
import {WorkspaceProvider} from '../workspace'

const LIGHT_THEME = buildLegacyTheme({})
const DARK_THEME = buildLegacyTheme({
  '--black': '#fff',
  '--white': '#111',
  '--component-bg': '#111',
  '--component-text-color': '#fff',
})

function SchemeProbe() {
  const scheme = useColorSchemeValue()
  const setScheme = useColorSchemeSetValue()
  return (
    <>
      <output data-testid="scheme">{scheme}</output>
      <output data-testid="can-switch">{String(setScheme !== false)}</output>
    </>
  )
}

async function renderStudioTheme(theme: StudioTheme, userScheme: 'light' | 'dark') {
  const workspace = await getMockWorkspace({})
  const activeWorkspace = {theme} as WorkspaceSummary
  return render(
    <ColorSchemeProvider scheme={userScheme}>
      <WorkspaceProvider workspace={workspace}>
        <ActiveWorkspaceMatcherContext.Provider value={{activeWorkspace, setActiveWorkspace() {}}}>
          <StudioThemeProvider>
            <GlobalStyle />
            <Card data-testid="card" padding={3}>
              <Text as="div" trim>
                Legacy theme
              </Text>
              <span data-testid="light-dark" style={{color: 'light-dark(red, blue)'}} />
            </Card>
            <SchemeProbe />
          </StudioThemeProvider>
        </ActiveWorkspaceMatcherContext.Provider>
      </WorkspaceProvider>
    </ColorSchemeProvider>,
  )
}

describe('StudioThemeProvider with buildLegacyTheme', () => {
  test.each([
    {legacy: 'light', theme: LIGHT_THEME, userScheme: 'light', other: 'dark'},
    {legacy: 'dark', theme: DARK_THEME, userScheme: 'dark', other: 'light'},
  ] as const)(
    'renders a $legacy legacy theme, and keeps it when the user prefers $other',
    async ({legacy, theme, userScheme, other}) => {
      const sameScheme = await renderStudioTheme(theme, userScheme)
      await expect.element(sameScheme.getByTestId('card')).toBeVisible()
      await expect.element(sameScheme.getByTestId('scheme')).toHaveTextContent(legacy)
      await expect.element(sameScheme.getByTestId('can-switch')).toHaveTextContent('false')
      await sameScheme.unmount()

      const otherScheme = await renderStudioTheme(theme, other)
      await expect.element(otherScheme.getByTestId('card')).toBeVisible()
      await expect.element(otherScheme.getByTestId('scheme')).toHaveTextContent(legacy)
      await expect.element(otherScheme.getByTestId('can-switch')).toHaveTextContent('false')
      expect(getComputedStyle(otherScheme.getByTestId('card').element()).colorScheme).toBe(legacy)
      expect(getComputedStyle(otherScheme.getByTestId('light-dark').element()).color).toBe(
        legacy === 'light' ? 'rgb(255, 0, 0)' : 'rgb(0, 0, 255)',
      )
    },
  )

  test('styles the document from the kit theme through GlobalStyle', async () => {
    // The kit does not read the `theme` option of the workspace: the page takes the background of
    // the default surface of the scheme, whatever the legacy theme says
    const screen = await renderStudioTheme(
      buildLegacyTheme({'--component-bg': '#ff0000', '--white': '#ff0000'}),
      'light',
    )
    await expect.element(screen.getByTestId('card')).toBeVisible()
    expect(getComputedStyle(document.documentElement).backgroundColor).toBe(
      getComputedStyle(screen.getByTestId('card').element()).backgroundColor,
    )
    expect(getComputedStyle(document.documentElement).backgroundColor).not.toBe('rgb(255, 0, 0)')
  })

  test.each([
    {legacy: 'light', theme: LIGHT_THEME, userScheme: 'dark'},
    {legacy: 'dark', theme: DARK_THEME, userScheme: 'light'},
  ] as const)(
    'paints the page in the $legacy scheme a workspace forces against a $userScheme preference',
    async ({legacy, theme, userScheme}) => {
      const screen = await renderStudioTheme(theme, userScheme)
      await expect.element(screen.getByTestId('card')).toBeVisible()

      const card = getComputedStyle(screen.getByTestId('card').element()).backgroundColor
      expect(getComputedStyle(document.documentElement).backgroundColor).toBe(card)
      expect(document.documentElement.dataset.scheme).toBe(legacy)

      const reference = await renderStudioTheme(theme, legacy)
      await expect.element(reference.getByTestId('card').first()).toBeVisible()
      expect(card).toBe(
        getComputedStyle(reference.getByTestId('card').first().element()).backgroundColor,
      )

      await reference.unmount()
      await screen.unmount()
      expect(document.documentElement.dataset.scheme).toBeUndefined()
    },
  )
})
