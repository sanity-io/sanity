/* oxlint-disable no-deprecated -- the legacy theme is deprecated, and these tests keep it working as on v6 */
import {Text} from '@astryxdesign/core/Text'
import {ActiveWorkspaceMatcherContext} from 'sanity/_singletons'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'

import {getMockWorkspace} from '../../../../test/testUtils/getMockWorkspaceFromConfig'
import {StudioCard} from '../../astryx'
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
            <StudioCard data-testid="card" padding={3}>
              <Text>Legacy theme</Text>
              <span data-testid="light-dark" style={{color: 'light-dark(red, blue)'}} />
            </StudioCard>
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

  test('styles the document from the shared theme through GlobalStyle', async () => {
    await renderStudioTheme(
      buildLegacyTheme({'--component-bg': '#ff0000', '--white': '#ff0000'}),
      'light',
    )
    // The legacy palette no longer reaches the document: the shared theme's surface does
    const probe = document.createElement('div')
    probe.style.backgroundColor = 'var(--sanity-color-surface-default-bg)'
    document.body.append(probe)
    const surfaceBackground = getComputedStyle(probe).backgroundColor
    probe.remove()

    expect(surfaceBackground).not.toBe('')
    expect(getComputedStyle(document.documentElement).backgroundColor).toBe(surfaceBackground)
  })
})
