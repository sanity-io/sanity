import {render, screen} from '@testing-library/react'
import {ActiveWorkspaceMatcherContext} from 'sanity/_singletons'
import {describe, expect, test} from 'vitest'

import {useLayer} from '../../astryx'
import {ElementWithChangeBar} from '../../changeIndicators/ElementWithChangeBar'
import {type WorkspaceSummary} from '../../config/types'
import {getDefaultTheme, type StudioTheme} from '../../theme'
import {buildLegacyTheme} from '../../theme/_legacy/theme'
import {StudioThemeProvider} from '../StudioThemeProvider'

function LayerProbe() {
  const {level, zIndex} = useLayer()
  return (
    <ElementWithChangeBar>
      <output data-testid="layer-info">{`${level}:${zIndex}`}</output>
    </ElementWithChangeBar>
  )
}

// oxlint-disable-next-line no-deprecated -- StudioThemeProvider accepts deprecated StudioTheme
function renderWithStudioTheme(theme: StudioTheme) {
  const activeWorkspace = {theme} as WorkspaceSummary
  return render(
    <ActiveWorkspaceMatcherContext.Provider value={{activeWorkspace, setActiveWorkspace() {}}}>
      <StudioThemeProvider>
        <LayerProbe />
      </StudioThemeProvider>
    </ActiveWorkspaceMatcherContext.Provider>,
  )
}

describe('StudioThemeProvider', () => {
  test('provides the local layer context for default themes', () => {
    // oxlint-disable-next-line no-deprecated -- verifies default theme branch mounts StudioLayerProvider
    renderWithStudioTheme(getDefaultTheme())
    expect(screen.getByTestId('layer-info')).toHaveTextContent('1:0')
    expect(screen.getByTestId('change-bar-wrapper')).toBeInTheDocument()
  })

  test('provides the local layer context for legacy themes', () => {
    // oxlint-disable-next-line no-deprecated -- verifies legacy theme branch mounts StudioLayerProvider
    renderWithStudioTheme(buildLegacyTheme({}))
    expect(screen.getByTestId('layer-info')).toHaveTextContent('1:0')
    expect(screen.getByTestId('change-bar-wrapper')).toBeInTheDocument()
  })
})
