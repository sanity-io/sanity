import {AddIcon} from '@sanity/icons/Add'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {CogIcon} from '@sanity/icons/Cog'
import {EditIcon} from '@sanity/icons/Edit'
import {PublishIcon} from '@sanity/icons/Publish'
import {TrashIcon} from '@sanity/icons/Trash'
import {useState} from 'react'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {TestWrapper} from '../../../test/browser/TestWrapper'
import {Card, MenuDivider, TabList, Text, VStack} from '../../kit'
import {Button} from '../button/Button'
import {ConfirmPopover} from '../confirmPopover/ConfirmPopover'
import {Dialog} from '../dialog/Dialog'
import {Menu} from '../menu/Menu'
import {MenuButton} from '../menuButton/MenuButton'
import {MenuGroup} from '../menuGroup/MenuGroup'
import {MenuItem} from '../menuItem/MenuItem'
import {Popover} from '../popover/Popover'
import {StatusMark} from '../statusMark/StatusMark'
import {Tab} from '../tab/Tab'
import {ToneIcon} from '../toneIcon/ToneIcon'

function Gallery() {
  const [tab, setTab] = useState('one')
  const [popoverOpen, setPopoverOpen] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  return (
    <VStack gap={4} padding={4} style={{width: 560}}>
      <div style={{display: 'flex', gap: 8}}>
        <Button text="Publish" tone="primary" />
        <Button mode="ghost" text="Ghost" />
        <Button mode="bleed" text="Bleed" />
        <Button disabled text="Disabled" />
        <Button icon={AddIcon} text="With icon" tooltipProps={{content: 'Adds a thing'}} />
        <Button icon={CogIcon} tooltipProps={{content: 'Settings', hotkeys: ['Ctrl', 'K']}} />
      </div>
      <TabList aria-label="Sections" gap={2}>
        <Tab
          aria-controls="panel"
          id="one"
          label="One"
          onClick={() => setTab('one')}
          selected={tab === 'one'}
        />
        <Tab
          aria-controls="panel"
          iconRight={<CogIcon />}
          id="two"
          label="Two"
          onClick={() => setTab('two')}
          selected={tab === 'two'}
        />
      </TabList>
      <div style={{alignItems: 'center', display: 'flex', gap: 12}}>
        <StatusMark mark="published" />
        <StatusMark mark="draft" />
        <StatusMark mark="scheduled" />
        <ToneIcon icon={AddIcon} tone="critical" />
      </div>
      <div style={{display: 'flex', gap: 8}}>
        <MenuButton
          button={<Button iconRight={ChevronDownIcon} mode="ghost" text="Actions" />}
          id="actions"
          menu={
            <Menu>
              <MenuItem icon={EditIcon} text="Edit" />
              <MenuItem hotkeys={['Ctrl', 'Alt', 'P']} icon={PublishIcon} text="Publish" />
              <MenuItem badgeText="New" icon={AddIcon} text="With badge" />
              <MenuItem __unstable_subtitle="Production" text="With subtitle" />
              <MenuItem disabled text="Disabled" />
              <MenuDivider />
              <MenuGroup icon={CogIcon} text="More">
                <MenuItem text="Nested item" />
              </MenuGroup>
              <MenuItem icon={TrashIcon} text="Delete" tone="critical" />
            </Menu>
          }
        />
        <Popover
          content={
            <Card padding={3}>
              <Text size={1}>Popover content</Text>
            </Card>
          }
          open={popoverOpen}
        >
          <Button mode="ghost" onClick={() => setPopoverOpen((open) => !open)} text="Popover" />
        </Popover>
        <Button
          mode="ghost"
          onClick={() => setDialogOpen(true)}
          ref={setAnchor}
          text="Dialog"
          tooltipProps={null}
        />
        <Button mode="ghost" onClick={() => setConfirmOpen(true)} text="Confirm" />
      </div>
      <ConfirmPopover
        message="Delete this document?"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => setConfirmOpen(false)}
        open={confirmOpen}
        referenceElement={anchor}
      />
      {dialogOpen ? (
        <Dialog
          footer={{
            cancelButton: {text: 'Keep'},
            confirmButton: {text: 'Unpublish'},
            description: 'This can be reverted',
          }}
          header="Unpublish document"
          id="dialog"
          onClose={() => setDialogOpen(false)}
          width={1}
        >
          <Text size={1}>Dialog body</Text>
        </Dialog>
      ) : null}
    </VStack>
  )
}

describe('ui-components on the kit', () => {
  test('renders buttons, tabs and menus, and opens the popups in the top layer', async () => {
    await render(
      <TestWrapper schemaTypes={[]}>
        <Gallery />
      </TestWrapper>,
    )

    // The first render of a file waits for the studio's i18n, so the gallery can mount a moment later
    await expect.element(page.getByRole('button', {exact: true, name: 'Publish'})).toBeVisible()
    const publish = page.getByRole('button', {exact: true, name: 'Publish'}).element()
    expect(getComputedStyle(publish).backgroundColor).toBe('rgb(255, 65, 0)')
    expect(getComputedStyle(publish).color).toBe('rgb(11, 11, 11)')

    const selected = page.getByRole('tab', {exact: true, name: 'One'}).element()
    const idle = page.getByRole('tab', {exact: true, name: 'Two'}).element()
    expect(selected).toHaveAttribute('aria-selected', 'true')
    expect(getComputedStyle(selected).backgroundColor).not.toBe(
      getComputedStyle(idle).backgroundColor,
    )
    await page.getByRole('tab', {exact: true, name: 'Two'}).click()
    expect(page.getByRole('tab', {exact: true, name: 'Two'}).element()).toHaveAttribute(
      'aria-selected',
      'true',
    )

    await page.getByRole('button', {name: 'With icon'}).hover()
    await expect.element(page.getByText('Adds a thing')).toBeVisible()

    await page.getByRole('button', {exact: true, name: 'Actions'}).click()
    const menu = page.getByRole('menu').element()
    expect(menu.matches(':popover-open')).toBe(true)
    await expect.element(page.getByRole('menuitem', {name: 'Edit'})).toBeVisible()
    await expect.element(page.getByRole('menuitem', {name: /With subtitle/})).toBeVisible()
    await expect.element(page.getByRole('menuitem', {name: /Publish/})).toBeVisible()
    await page.getByRole('menuitem', {name: /More/}).click()
    await expect.element(page.getByRole('menuitem', {name: 'Nested item'})).toBeVisible()
  })

  test('opens a dialog with the studio footer and a confirm popover', async () => {
    await render(
      <TestWrapper schemaTypes={[]}>
        <Gallery />
      </TestWrapper>,
    )

    await page.getByRole('button', {exact: true, name: 'Dialog'}).click()
    const dialog = page.getByRole('dialog')
    await expect.element(dialog).toBeVisible()
    await expect.element(page.getByText('Unpublish document')).toBeVisible()
    await expect.element(page.getByTestId('confirm-button')).toBeVisible()
    await expect.element(page.getByText('This can be reverted')).toBeVisible()
    await page.getByTestId('cancel-button').click()
    await expect.element(dialog).not.toBeInTheDocument()

    await page.getByRole('button', {exact: true, name: 'Confirm'}).click()
    await expect.element(page.getByTestId('confirm-popover-confirm-button')).toBeVisible()
    await page.getByTestId('confirm-popover-cancel-button').click()
    await expect.element(page.getByTestId('confirm-popover-confirm-button')).not.toBeInTheDocument()
  })
})
