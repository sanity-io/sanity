/* oxlint-disable no-deprecated -- the legacy theme is deprecated, and these tests keep it working as on v6 */
import {render, screen} from '@testing-library/react'
import {ActiveWorkspaceMatcherContext} from 'sanity/_singletons'
import {afterEach, describe, expect, it} from 'vitest'

import {getMockWorkspace} from '../../../../test/testUtils/getMockWorkspaceFromConfig'
import {useLayer} from '../../../ui-components/layer/useLayer'
import {type WorkspaceSummary} from '../../config/types'
import {defaultTheme, type StudioTheme} from '../../theme'
import {buildLegacyTheme} from '../../theme/_legacy/theme'
import {ColorSchemeProvider, useColorSchemeSetValue, useColorSchemeValue} from '../colorScheme'
import {StudioThemeProvider} from '../StudioThemeProvider'
import {WorkspaceProvider} from '../workspace'

function Probe() {
  const scheme = useColorSchemeValue()
  const setScheme = useColorSchemeSetValue()
  const layer = useLayer()
  return (
    <>
      <output data-testid="scheme">{scheme}</output>
      <output data-testid="can-switch">{String(setScheme !== false)}</output>
      <output data-testid="level">{layer.level}</output>
    </>
  )
}

async function renderStudioTheme(theme: StudioTheme, userScheme: 'light' | 'dark' = 'light') {
  const workspace = await getMockWorkspace({})
  const activeWorkspace = {theme} as WorkspaceSummary
  return render(
    <ColorSchemeProvider scheme={userScheme}>
      <WorkspaceProvider workspace={workspace}>
        <ActiveWorkspaceMatcherContext.Provider value={{activeWorkspace, setActiveWorkspace() {}}}>
          <StudioThemeProvider>
            <Probe />
          </StudioThemeProvider>
        </ActiveWorkspaceMatcherContext.Provider>
      </WorkspaceProvider>
    </ColorSchemeProvider>,
  )
}

describe('StudioThemeProvider', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('style')
  })

  it('opens a layer and leaves the document alone for the default theme', async () => {
    await renderStudioTheme(defaultTheme, 'dark')

    expect(screen.getByTestId('level')).toHaveTextContent('1')
    expect(screen.getByTestId('scheme')).toHaveTextContent('dark')
    expect(document.documentElement.style.getPropertyValue('--sui-black')).toBe('')
  })

  it('sets the custom properties of a legacy theme on the document root, and removes them again', async () => {
    const {unmount} = await renderStudioTheme(
      buildLegacyTheme({'--component-bg': '#ff0000', '--focus-color': '#0000ff'}),
    )

    const rootStyle = document.documentElement.style
    expect(rootStyle.getPropertyValue('--sanity-color-surface-default-bg')).toBe('#ff0000')
    expect(rootStyle.getPropertyValue('--sanity-color-focus-ring')).toBe('#0000ff')
    expect(rootStyle.getPropertyValue('--sui-focus-outline')).toBe('1px solid #0000ff')

    unmount()

    expect(rootStyle.getPropertyValue('--sanity-color-surface-default-bg')).toBe('')
    expect(rootStyle.getPropertyValue('--sanity-color-focus-ring')).toBe('')
  })

  it('keeps a dark legacy theme dark, when the user asks for light, and takes the switch away', async () => {
    const {unmount} = await renderStudioTheme(
      buildLegacyTheme({
        '--black': '#fff',
        '--white': '#111',
        '--component-bg': '#111',
        '--component-text-color': '#fff',
      }),
      'light',
    )

    expect(screen.getByTestId('scheme')).toHaveTextContent('dark')
    expect(screen.getByTestId('can-switch')).toHaveTextContent('false')
    expect(document.documentElement.style.colorScheme).toBe('dark')

    unmount()

    expect(document.documentElement.style.colorScheme).not.toBe('dark')
  })
})
