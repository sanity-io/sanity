import {render, screen} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {Layer, LayerProvider, useLayer} from '..'

function stubWidth(width: number) {
  vi.stubGlobal('matchMedia', (query: string) => {
    const min = /\(min-width: (\d+)px\)/.exec(query)
    return {
      addEventListener: () => {},
      matches: min ? width >= Number(min[1]) : false,
      media: query,
      removeEventListener: () => {},
    }
  })
}

beforeEach(() => stubWidth(1000))
afterEach(() => vi.unstubAllGlobals())

function zIndexOf(width: number, zOffset: number | number[]) {
  stubWidth(width)
  let contextZIndex = -1
  function Inner() {
    contextZIndex = useLayer().zIndex
    return null
  }
  const {unmount} = render(
    <LayerProvider>
      <Layer data-testid="layer" zOffset={zOffset}>
        <Inner />
      </Layer>
    </LayerProvider>,
  )
  const zIndex = Number(screen.getByTestId('layer').style.zIndex)
  unmount()
  return {contextZIndex, zIndex}
}

describe('Layer zOffset', () => {
  it('picks the entry of a responsive offset for the current breakpoint, as v4 does', () => {
    // The theme's breakpoints are 360, 600, 900, 1200, 1800 and 2400px
    const base = zIndexOf(200, 0).zIndex

    expect(zIndexOf(200, [0, 10, 100]).zIndex).toBe(base)
    expect(zIndexOf(400, [0, 10, 100]).zIndex).toBe(base + 10)
    expect(zIndexOf(700, [0, 10, 100]).zIndex).toBe(base + 100)
    expect(zIndexOf(3000, [0, 10, 100]).zIndex).toBe(base + 100)
  })

  it('gives the layer and the layers inside it the same z-index', () => {
    for (const width of [200, 400, 700]) {
      const {contextZIndex, zIndex} = zIndexOf(width, [0, 10, 100])
      expect(contextZIndex, `at ${width}px`).toBe(zIndex)
    }
  })

  it('takes a plain number as before', () => {
    const base = zIndexOf(200, 0).zIndex
    expect(zIndexOf(1000, 7).zIndex).toBe(base + 7)
  })

  it('adds the offset to the layer above and nothing else, as v4 does', () => {
    const seen: Record<string, number> = {}
    function Probe(props: {name: string}) {
      seen[props.name] = useLayer().zIndex
      return null
    }
    render(
      <LayerProvider zOffset={10}>
        <Probe name="outer" />
        <LayerProvider>
          <Probe name="providerWithoutOffset" />
        </LayerProvider>
        <LayerProvider zOffset={3}>
          <Probe name="providerWithOffset" />
        </LayerProvider>
        <Layer data-testid="default">
          <Probe name="layerWithoutOffset" />
        </Layer>
        <Layer data-testid="explicit" zOffset={0}>
          <Probe name="layerWithZeroOffset" />
        </Layer>
      </LayerProvider>,
    )
    expect(seen.outer).toBe(10)
    expect(seen.providerWithoutOffset).toBe(10)
    expect(seen.providerWithOffset).toBe(13)
    expect(seen.layerWithoutOffset).toBe(11)
    expect(screen.getByTestId('default').style.zIndex).toBe('11')
    expect(seen.layerWithZeroOffset).toBe(10)
    expect(screen.getByTestId('explicit').style.zIndex).toBe('10')
  })

  it('lets a caller replace data-ui', () => {
    render(
      <LayerProvider>
        <Layer data-testid="layer" data-ui="Mine" />
      </LayerProvider>,
    )
    expect(screen.getByTestId('layer')).toHaveAttribute('data-ui', 'Mine')
  })
})
