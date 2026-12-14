import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'

import {Text} from '../../typography/Text/Text'
import {KitProvider} from '../KitProvider'

describe('fonts', () => {
  it('loads Inter and IBM Plex Mono from the stylesheet the Panda plugin fills', async () => {
    await render(
      <KitProvider scheme="light">
        <Text>Hello world</Text>
      </KitProvider>,
    )
    await Promise.all([
      document.fonts.load('400 15px "Inter Variable"', 'Hello'),
      document.fonts.load('400 15px "IBM Plex Mono"', 'Hello'),
    ])

    const loaded = [...document.fonts]
      .filter((face) => face.status === 'loaded')
      .map((face) => face.family.replaceAll('"', ''))
    expect(loaded).toContain('Inter Variable')
    expect(loaded).toContain('IBM Plex Mono')
    expect(document.fonts.check('400 15px "Inter Variable"', 'Hello')).toBe(true)
  })
})
