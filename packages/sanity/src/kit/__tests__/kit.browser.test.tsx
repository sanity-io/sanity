import * as stylex from '@stylexjs/stylex'
import {useState} from 'react'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {
  Autocomplete,
  Avatar,
  Checkbox,
  Dialog,
  Menu,
  MenuButton,
  MenuDivider,
  MenuGroup,
  MenuItem,
  Popover,
  Radio,
  Select,
  Switch,
  Tab,
  TabList,
  TabPanel,
  TextArea,
  TextInput,
  Tooltip,
  VirtualList,
} from '..'

const overrides = stylex.create({
  red: {backgroundColor: 'rgb(200, 10, 20)'},
})

function Gallery() {
  const [tab, setTab] = useState('one')
  const [popoverOpen, setPopoverOpen] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  return (
    <div
      style={{
        display: 'grid',
        fontFamily: 'sans-serif',
        gap: 16,
        maxWidth: 520,
        padding: 24,
      }}
    >
      <TextInput aria-label="Name" clearButton={{'aria-label': 'Clear'}} defaultValue="Ada" />
      <TextInput aria-label="Read only" readOnly defaultValue="Read only" />
      <TextInput aria-label="Invalid" customValidity="Required" defaultValue="Invalid" />
      <TextArea aria-label="Notes" defaultValue="Notes" rows={2} xstyle={overrides.red} />
      <Select aria-label="Fruit" defaultValue="pear">
        <option value="apple">Apple</option>
        <option value="pear">Pear</option>
      </Select>
      <Autocomplete
        aria-label="Search"
        id="search"
        options={[{value: 'alpha'}, {value: 'beta'}]}
        value="alpha"
      />
      <div style={{alignItems: 'center', display: 'flex', gap: 16}}>
        <Checkbox aria-label="Checked" defaultChecked />
        <Checkbox aria-label="Unchecked" />
        <Checkbox aria-label="Mixed" indeterminate />
        <Switch aria-label="On" defaultChecked />
        <Switch aria-label="Off" />
        <Radio aria-label="Radio on" defaultChecked name="r" />
        <Radio aria-label="Radio off" name="r" />
      </div>
      <TabList aria-label="Sections">
        <Tab
          aria-controls="p1"
          id="one"
          label="One"
          onClick={() => setTab('one')}
          selected={tab === 'one'}
        />
        <Tab
          aria-controls="p2"
          id="two"
          label="Two"
          onClick={() => setTab('two')}
          selected={tab === 'two'}
        />
      </TabList>
      <TabPanel aria-labelledby={tab} id={tab === 'one' ? 'p1' : 'p2'}>
        Panel {tab}
      </TabPanel>
      <div style={{display: 'flex', gap: 8}}>
        <MenuButton
          button={<button type="button">Menu</button>}
          id="menu"
          menu={
            <Menu>
              <MenuItem text="Copy" hotkeys={['Ctrl', 'C']} />
              <MenuItem selected text="Selected" />
              <MenuItem disabled text="Disabled" />
              <MenuDivider />
              <MenuItem tone="critical" text="Delete" />
              <MenuGroup text="More">
                <MenuItem text="Nested" />
              </MenuGroup>
            </Menu>
          }
        />
        <Tooltip content="A tooltip" delay={0}>
          <button type="button">Tooltip</button>
        </Tooltip>
        <Popover content={<div style={{padding: 12}}>Popover content</div>} open={popoverOpen}>
          <button type="button" onClick={() => setPopoverOpen((open) => !open)}>
            Popover
          </button>
        </Popover>
        <button type="button" onClick={() => setDialogOpen(true)}>
          Dialog
        </button>
      </div>
      {dialogOpen ? (
        <Dialog
          closeButtonLabel="Close"
          footer={<button type="button">Confirm</button>}
          header="Dialog header"
          id="dialog"
          onClose={() => setDialogOpen(false)}
          padding={4}
          width={1}
        >
          Dialog body
        </Dialog>
      ) : null}
    </div>
  )
}

describe('kit', () => {
  test('styles the inputs from the theme and renders the popups in the top layer', async () => {
    document.documentElement.style.colorScheme = 'light'
    await render(<Gallery />)

    const input = page
      .getByRole('textbox', {exact: true, name: 'Name'})
      .element() as HTMLInputElement
    const field = input.parentElement!
    expect(getComputedStyle(field).borderTopWidth).toBe('1px')
    expect(getComputedStyle(field).borderTopColor).not.toBe('rgba(0, 0, 0, 0)')
    expect(getComputedStyle(field).borderTopLeftRadius).toBe('3px')

    const notes = page.getByRole('textbox', {exact: true, name: 'Notes'}).element()
    expect(getComputedStyle(notes).backgroundColor).toBe('rgb(200, 10, 20)')

    const checked = page.getByRole('checkbox', {exact: true, name: 'Checked'}).element()
    expect(getComputedStyle(checked).backgroundColor).toBe('rgb(255, 65, 0)')
    expect(getComputedStyle(checked).width).toBe('17px')

    const on = page.getByRole('switch', {exact: true, name: 'On'}).element()
    expect(getComputedStyle(on).backgroundColor).toBe('rgb(255, 65, 0)')

    const selected = page.getByRole('tab', {exact: true, name: 'One'}).element()
    const idle = page.getByRole('tab', {exact: true, name: 'Two'}).element()
    expect(getComputedStyle(selected).backgroundColor).not.toBe(
      getComputedStyle(idle).backgroundColor,
    )

    await page.getByRole('button', {exact: true, name: 'Menu'}).click()
    const menu = page.getByRole('menu').element()
    expect(menu.matches(':popover-open')).toBe(true)
    expect(getComputedStyle(menu).position).toBe('fixed')
    await expect.element(page.getByRole('menuitem', {name: 'Copy Ctrl C'})).toBeVisible()
    await userEvent.keyboard('{Escape}')

    await page.getByRole('button', {exact: true, name: 'Popover'}).click()
    const popover = page.getByText('Popover content').element().closest('[popover]')!
    expect(popover.matches(':popover-open')).toBe(true)
    await page.getByRole('button', {exact: true, name: 'Popover'}).click()

    await page.getByRole('combobox', {exact: true, name: 'Fruit'}).click()
    await expect.element(page.getByRole('option', {exact: true, name: 'Apple'})).toBeVisible()
    await userEvent.keyboard('{Escape}')

    await page.getByRole('button', {exact: true, name: 'Dialog'}).click()
    await expect.element(page.getByRole('dialog')).toBeVisible()
  })
})

describe('Avatar', () => {
  test('rounds the avatar itself, so the colour behind the initials is a circle', async () => {
    void render(<Avatar initials="D" size={2} title="Doug" />)
    const avatar = page.getByRole('img', {name: 'Doug'})
    await expect.element(avatar).toBeVisible()
    expect(getComputedStyle(avatar.element()).borderTopLeftRadius).toBe('50%')
  })

  test('shows its title as the browser tooltip, as v4 did', async () => {
    void render(<Avatar initials="D" size={2} title="Doug" />)
    await expect.element(page.getByRole('img', {name: 'Doug'})).toHaveAttribute('title', 'Doug')
  })
})

describe('VirtualList', () => {
  test('measures the rows of a list that mounted empty once its rows arrive', async () => {
    const renderRow = (item: string) => <div style={{height: 20}}>{item}</div>
    function LateRows() {
      const [rows, setRows] = useState<string[]>([])
      return (
        <div style={{height: 200, overflowY: 'scroll'}}>
          <button type="button" onClick={() => setRows(['Late 0', 'Late 1', 'Late 2'])}>
            Load
          </button>
          <VirtualList items={rows} renderItem={renderRow} />
        </div>
      )
    }

    void render(<LateRows />)
    await userEvent.click(page.getByRole('button', {name: 'Load'}))
    await expect.element(page.getByText('Late 2', {exact: true})).toBeVisible()
  })

  const items = Array.from({length: 200}, (_, index) => `Row ${index}`)

  function Scroller() {
    return (
      <div data-testid="scroller" style={{height: 200, overflowY: 'scroll'}}>
        <VirtualList items={items} renderItem={(item) => <div style={{height: 20}}>{item}</div>} />
      </div>
    )
  }

  test('renders only the rows in view, as tall as the whole list, and follows the scroll', async () => {
    void render(<Scroller />)

    await expect.element(page.getByText('Row 0', {exact: true})).toBeVisible()
    const scroller = document.querySelector<HTMLElement>('[data-testid="scroller"]')!
    expect(document.querySelectorAll('[data-ui="VirtualList"] > div > div').length).toBeLessThan(30)
    expect(scroller.scrollHeight).toBe(200 * 20)
    expect(document.body).not.toHaveTextContent('Row 150')

    scroller.scrollTop = 150 * 20
    await expect.element(page.getByText('Row 150', {exact: true})).toBeVisible()
    expect(document.body).not.toHaveTextContent('Row 0 ')
  })
})
