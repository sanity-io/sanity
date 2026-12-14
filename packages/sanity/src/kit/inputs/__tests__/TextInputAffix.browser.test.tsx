import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'

import {KitRoot, TextInput} from '../..'

function Stage(props: {prefix?: boolean; suffix?: boolean}) {
  return (
    <KitRoot>
      <div style={{padding: 16, width: 400}}>
        <TextInput
          aria-label="Location"
          prefix={props.prefix ? <span data-testid="prefix">P</span> : undefined}
          suffix={props.suffix ? <span data-testid="suffix">S</span> : undefined}
          value="/"
        />
      </div>
    </KitRoot>
  )
}

function parts() {
  const root = document.querySelector<HTMLElement>('[data-ui="TextInput"]')!
  const prefix =
    document.querySelector<HTMLElement>('[data-testid="prefix"]')?.parentElement?.parentElement
  const suffix =
    document.querySelector<HTMLElement>('[data-testid="suffix"]')?.parentElement?.parentElement
  const field = [...root.children].find(
    (child) => child !== prefix && child !== suffix,
  ) as HTMLElement
  return {root, prefix, suffix, field}
}

const style = (element: Element) => getComputedStyle(element)

describe('a prefix and a suffix are attached to the field, as in v4', () => {
  test('the prefix takes the outer three borders and squares the corners it shares with the field', async () => {
    void render(<Stage prefix />)
    await new Promise((resolve) => setTimeout(resolve, 100))
    const {prefix, field} = parts()
    const affix = style(prefix!)
    expect(affix.borderTopWidth).toBe('1px')
    expect(affix.borderBottomWidth).toBe('1px')
    expect(affix.borderLeftWidth).toBe('1px')
    expect(affix.borderRightWidth).toBe('0px')
    expect(affix.borderTopLeftRadius).not.toBe('0px')
    expect(affix.borderTopRightRadius).toBe('0px')
    expect(affix.borderBottomRightRadius).toBe('0px')
    expect(style(field).borderTopLeftRadius).toBe('0px')
    expect(style(field).borderBottomLeftRadius).toBe('0px')
    expect(style(field).borderTopRightRadius).not.toBe('0px')
    expect(prefix!.getBoundingClientRect().height).toBe(field.getBoundingClientRect().height)
  })

  test('the suffix mirrors the prefix', async () => {
    void render(<Stage suffix />)
    await new Promise((resolve) => setTimeout(resolve, 100))
    const {suffix, field} = parts()
    const affix = style(suffix!)
    expect(affix.borderTopWidth).toBe('1px')
    expect(affix.borderBottomWidth).toBe('1px')
    expect(affix.borderRightWidth).toBe('1px')
    expect(affix.borderLeftWidth).toBe('0px')
    expect(affix.borderTopRightRadius).not.toBe('0px')
    expect(affix.borderTopLeftRadius).toBe('0px')
    expect(style(field).borderTopRightRadius).toBe('0px')
    expect(style(field).borderTopLeftRadius).not.toBe('0px')
  })

  test('a field with no affix keeps all four rounded corners', async () => {
    void render(<Stage />)
    await new Promise((resolve) => setTimeout(resolve, 100))
    const {field} = parts()
    expect(style(field).borderTopLeftRadius).not.toBe('0px')
    expect(style(field).borderTopRightRadius).not.toBe('0px')
  })
})
