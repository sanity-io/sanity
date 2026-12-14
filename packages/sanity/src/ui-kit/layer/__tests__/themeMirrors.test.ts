import {sanityThemePreset} from '@repo/eval-sanity-theme/panda/preset.ts'
import {describe, expect, test} from 'vitest'

import {CONTAINER_SIZES} from '../../overlays/containerSizes'
import {kitScales} from '../../theme/tokens'
import {LAYER_Z_OFFSET} from '../constants'

type TokenGroup = {value?: string | number} & {
  [key: string]: TokenGroup | string | number | undefined
}

const tokens = sanityThemePreset.theme.extend.tokens as unknown as Record<string, TokenGroup>

function px(value: string | number | undefined): number {
  return Number.parseFloat(String(value))
}

// `LayerProvider` computes z-indexes in JS and the popups read container widths from numbers, so
// those numbers mirror theme tokens. This is what keeps them from drifting.
describe('theme mirrors', () => {
  test('the layer offsets are the zIndex tokens', () => {
    const zIndex = tokens.zIndex as Record<string, {value: number}>
    expect(LAYER_Z_OFFSET).toEqual({
      dialog: Number(zIndex.dialog.value),
      popover: Number(zIndex.popover.value),
      tooltip: Number(zIndex.tooltip.value),
    })
  })

  test('the kit media breakpoints are the sizes.media tokens', () => {
    const media = (tokens.sizes as Record<string, unknown>).media as Record<string, {value: string}>
    expect([...kitScales.media]).toEqual(
      Object.keys(media)
        .sort()
        .map((key) => px(media[key].value)),
    )
  })

  test('the container sizes are the sizes.container tokens', () => {
    const container = (tokens.sizes as Record<string, unknown>).container as Record<
      string,
      {value: string}
    >
    expect([...CONTAINER_SIZES]).toEqual(
      Object.keys(container)
        .sort()
        .map((key) => px(container[key].value)),
    )
  })
})
