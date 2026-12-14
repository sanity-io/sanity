import {ThemeProvider} from '@sanity/ui'
import {Autocomplete as LegacyAutocomplete} from '@sanity/ui/autocomplete'
import {buildTheme} from '@sanity/ui/theme'
import {type ComponentProps} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'

import {LayerProvider} from '../../layer'
import {KitProvider} from '../../theme'
import {Autocomplete} from '../Autocomplete'

const theme = buildTheme()
const OPTIONS = [{value: 'apple'}, {value: 'banana'}]

type Props = Partial<ComponentProps<typeof Autocomplete>>

function measure(root: Element) {
  const field = root.getBoundingClientRect()
  const input = root.querySelector('input')!.getBoundingClientRect()
  const buttons = Object.fromEntries(
    [...root.querySelectorAll('button')].map((button) => {
      const rect = button.getBoundingClientRect()
      return [
        button.getAttribute('aria-label'),
        {
          fromRight: Math.round(field.right - rect.right),
          fromTop: Math.round(rect.top - field.top),
          size: Math.round(rect.height),
        },
      ]
    }),
  )
  return {field: Math.round(field.height), input: Math.round(input.height), buttons}
}

async function geometry(props: Props) {
  await render(
    <ThemeProvider theme={theme}>
      <div data-testid="v4" style={{width: 500}}>
        <LegacyAutocomplete id="v4" options={OPTIONS} {...(props as object)} />
      </div>
      <KitProvider>
        <LayerProvider>
          <div data-testid="kit" style={{width: 500}}>
            <Autocomplete id="kit" options={OPTIONS} {...props} />
          </div>
        </LayerProvider>
      </KitProvider>
    </ThemeProvider>,
  )
  const root = (id: string) => document.querySelector(`[data-testid="${id}"]`)!.firstElementChild!
  return {v4: measure(root('v4')), kit: measure(root('kit'))}
}

describe('the field of an Autocomplete', () => {
  it('is as high as the field of @sanity/ui, with or without buttons', async () => {
    const plain = await geometry({})
    expect(plain.kit.field).toBe(35)
    expect(plain.kit).toEqual(plain.v4)
  })

  it('keeps the open button in a box that reaches the edges of the field', async () => {
    const {kit, v4} = await geometry({openButton: true})
    expect(kit.field).toBe(v4.field)
    expect(kit.input).toBe(v4.input)
    expect(kit.buttons['Open']).toEqual(v4.buttons['Open'])
  })

  it('does the same with a clear button, and at a smaller size', async () => {
    const withValue = await geometry({openButton: true, value: 'apple'})
    expect(withValue.kit.field).toBe(withValue.v4.field)
    expect(withValue.kit.buttons['Open']).toEqual(withValue.v4.buttons['Open'])
    expect(withValue.kit.buttons['Clear']?.fromTop).toBe(withValue.v4.buttons['Clear']?.fromTop)

    const small = await geometry({fontSize: 1, openButton: true, padding: 2})
    expect(small.kit.field).toBe(small.v4.field)
    expect(small.kit.buttons['Open']).toEqual(small.v4.buttons['Open'])
  })
})
