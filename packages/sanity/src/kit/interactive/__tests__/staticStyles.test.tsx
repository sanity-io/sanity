import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import {Checkbox, Select, Switch, TabList, Tab, TextArea, TextInput} from '../..'
import {Menu, MenuItem} from '../../menu'
import {Dialog, Popover} from '../../overlays'

/** The inline custom properties a dynamic StyleX style writes (`--x-…`), not the UI SDK's own. */
function inlineVars(element: Element): string[] {
  const style = element.getAttribute('style') ?? ''
  return style.match(/--x-[\w-]+/g) ?? []
}

describe('interactive components', () => {
  it('write no inline custom properties for default and token-valued props', () => {
    render(
      <>
        <TextInput aria-label="input" />
        <TextInput aria-label="spaced" fontSize={1} gap={2} padding={4} radius={3} />
        <TextArea aria-label="area" />
        <Select aria-label="select">
          <option value="a">A</option>
        </Select>
        <Checkbox aria-label="checkbox" />
        <Switch aria-label="switch" />
        <TabList gap={2}>
          <Tab aria-controls="p" fontSize={1} id="t" label="Tab" padding={3} selected />
        </TabList>
        <Menu padding={2}>
          <MenuItem padding={2} radius={1} text="Item" tone="primary" />
        </Menu>
        <Popover content="Content" open padding={2} radius={2} width={1}>
          <button type="button">Anchor</button>
        </Popover>
        <Dialog header="Title" id="dialog" padding={3} width={2}>
          Body
        </Dialog>
      </>,
    )
    const elements = document.body.querySelectorAll('[data-ui], [data-slot="popover-content"]')
    expect(elements.length).toBeGreaterThan(5)
    for (const element of elements) expect(inlineVars(element), element.outerHTML).toEqual([])
    expect(
      document.querySelector('[data-ui="Popover"], [data-slot="popover-content"]'),
    ).not.toBeNull()
  })

  it('writes custom properties only for a responsive array', () => {
    render(<TextInput aria-label="responsive" padding={[2, 3]} />)
    const field = screen.getByRole('textbox').closest('[data-slot]')!.parentElement!
    const owners = [field, ...field.querySelectorAll('*')].filter(
      (element) => inlineVars(element).length > 0,
    )
    expect(owners.length).toBeGreaterThan(0)
  })
})
