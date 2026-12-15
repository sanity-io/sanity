import {
  LayerProvider as LegacyLayerProvider,
  ThemeProvider,
  useLayer as useLegacyLayer,
} from '@sanity/ui'
import {buildTheme} from '@sanity/ui/theme'
import {render, screen} from '@testing-library/react'
import {describe, expect, test} from 'vitest'

import {LayerProvider, useLayer} from '..'

const theme = buildTheme()

function Probe() {
  const kit = useLayer()
  const legacy = useLegacyLayer()
  return <output data-kit-z={kit.zIndex} data-legacy-z={legacy.zIndex} data-testid="probe" />
}

function read(): {kit: number; legacy: number} {
  const {kitZ, legacyZ} = screen.getByTestId('probe').dataset
  return {kit: Number(kitZ), legacy: Number(legacyZ)}
}

describe('a kit LayerProvider', () => {
  test('gives what is inside it the same layer in @sanity/ui v4, as its offset says', () => {
    render(
      <ThemeProvider theme={theme}>
        <LegacyLayerProvider>
          <LayerProvider zOffset={100}>
            <LayerProvider zOffset={600}>
              <Probe />
            </LayerProvider>
          </LayerProvider>
        </LegacyLayerProvider>
      </ThemeProvider>,
    )

    expect(read()).toEqual({kit: 700, legacy: 700})
  })

  test('stacks on a surrounding v4 layer that is higher than the kit layers above it', () => {
    render(
      <ThemeProvider theme={theme}>
        <LayerProvider zOffset={100}>
          {/* A plugin's v4 dialog, inside a kit pane */}
          <LegacyLayerProvider zOffset={500}>
            <LayerProvider zOffset={10}>
              <Probe />
            </LayerProvider>
          </LegacyLayerProvider>
        </LayerProvider>
      </ThemeProvider>,
    )

    expect(read()).toEqual({kit: 610, legacy: 610})
  })

  test('follows an offset per breakpoint with the same one in v4', () => {
    render(
      <ThemeProvider theme={theme}>
        <LegacyLayerProvider>
          <LayerProvider zOffset={[10, 20, 30]}>
            <Probe />
          </LayerProvider>
        </LegacyLayerProvider>
      </ThemeProvider>,
    )

    const {kit, legacy} = read()
    expect(legacy).toBe(kit)
  })

  test('renders without a v4 ThemeProvider, and then adds no v4 layer', () => {
    function KitOnly() {
      const kit = useLayer()
      return <output data-testid="kit" data-z={kit.zIndex} />
    }
    render(
      <LayerProvider zOffset={42}>
        <KitOnly />
      </LayerProvider>,
    )

    expect(screen.getByTestId('kit')).toHaveAttribute('data-z', '42')
  })
})
