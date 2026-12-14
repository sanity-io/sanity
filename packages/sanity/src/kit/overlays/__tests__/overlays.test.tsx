import {Portal as LegacyPortal} from '@sanity/ui'
import {render, screen, waitFor} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {useState} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {
  Dialog,
  Layer,
  LayerProvider,
  Popover,
  Portal,
  PortalProvider,
  ToastProvider,
  Tooltip,
  useLayer,
  usePortal,
  useToast,
} from '..'
import {TextInput} from '../../inputs'
import {Menu, MenuButton, MenuItem} from '../../menu'

describe('Popover', () => {
  it('shows its content only while open, beside the child it wraps', async () => {
    function Example() {
      const [open, setOpen] = useState(false)
      return (
        <Popover content={<p>Popover content</p>} open={open}>
          <button type="button" onClick={() => setOpen((current) => !current)}>
            Toggle
          </button>
        </Popover>
      )
    }
    render(<Example />)
    expect(screen.queryByText('Popover content')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', {name: 'Toggle'}))
    expect(screen.getByText('Popover content')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', {name: 'Toggle'}))
    await waitFor(() => expect(screen.queryByText('Popover content')).not.toBeInTheDocument())
  })

  it('does not close itself on an outside press or Escape: the caller owns open', async () => {
    render(
      <>
        <button type="button">Outside</button>
        <Popover content={<p>Popover content</p>} open>
          <button type="button">Anchor</button>
        </Popover>
      </>,
    )
    await userEvent.click(screen.getByRole('button', {name: 'Outside'}))
    await userEvent.keyboard('{Escape}')
    expect(screen.getByText('Popover content')).toBeInTheDocument()
  })

  it('keeps the v4 props it has no use for off the DOM', () => {
    render(
      <Popover
        constrainSize
        content={<p>Popover content</p>}
        fallbackPlacements={['left', 'bottom']}
        open
        portal
        preventOverflow
      >
        <button type="button">Anchor</button>
      </Popover>,
    )
    const popup = screen.getByText('Popover content').closest('[popover]')!
    for (const name of ['constrainsize', 'fallbackplacements', 'portal', 'preventoverflow']) {
      expect(popup).not.toHaveAttribute(name)
    }
  })

  it('renders nothing while disabled', () => {
    render(
      <Popover content={<p>Popover content</p>} disabled open>
        <button type="button">Anchor</button>
      </Popover>,
    )
    expect(screen.queryByText('Popover content')).not.toBeInTheDocument()
  })

  it('positions against referenceElement and leaves children out', () => {
    const reference = document.createElement('div')
    document.body.append(reference)
    render(
      <Popover content={<p>Popover content</p>} open referenceElement={reference}>
        <button type="button">Anchor</button>
      </Popover>,
    )
    expect(screen.getByText('Popover content')).toBeInTheDocument()
    expect(screen.queryByRole('button', {name: 'Anchor'})).not.toBeInTheDocument()
    reference.remove()
  })

  it('anchors to its child without turning it into a trigger', () => {
    render(
      <>
        <Popover content={<p>One</p>} open>
          <div data-testid="label" id="label-id">
            Label
          </div>
        </Popover>
        <Popover content={<p>Two</p>} open>
          <input aria-label="Search" id="search-id" />
        </Popover>
      </>,
    )

    const label = screen.getByTestId('label')
    expect(label).toHaveAttribute('id', 'label-id')
    expect(label).not.toHaveAttribute('role')
    expect(label).not.toHaveAttribute('tabindex')
    const search = screen.getByRole('textbox', {name: 'Search'})
    expect(search).toHaveAttribute('id', 'search-id')
    expect(search).not.toHaveAttribute('type', 'button')
    expect(screen.getByText('One')).toBeInTheDocument()
    expect(screen.getByText('Two')).toBeInTheDocument()
  })

  it('gives the content its own layer', async () => {
    function Content() {
      const {isTopLayer} = useLayer()
      return <p>{isTopLayer ? 'top layer' : 'covered'}</p>
    }
    render(
      <LayerProvider>
        <Popover content={<Content />} open>
          <button type="button">Anchor</button>
        </Popover>
      </LayerProvider>,
    )
    expect(screen.getByText('top layer')).toBeInTheDocument()
  })
})

describe('Tooltip', () => {
  it('opens its content on hover and closes on Escape', async () => {
    render(
      <Tooltip content="Save the document" delay={0}>
        <button type="button">Save</button>
      </Tooltip>,
    )
    const tooltip = screen.getByText('Save the document').closest('[data-slot="tooltip-content"]')!
    expect(tooltip).toHaveAttribute('hidden')

    await userEvent.hover(screen.getByRole('button', {name: /Save/}))
    await waitFor(() => expect(tooltip).not.toHaveAttribute('hidden'))
    expect(tooltip).toHaveAttribute('data-open')

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(tooltip).toHaveAttribute('hidden'))
  })

  it('names its content Tooltip with data-ui, as v4 does, and lets a caller replace it', () => {
    render(
      <>
        <Tooltip content="Default name" delay={0}>
          <button type="button">One</button>
        </Tooltip>
        <Tooltip content="Custom name" data-ui="MyTooltip" delay={0}>
          <button type="button">Two</button>
        </Tooltip>
      </>,
    )

    expect(
      screen.getByText('Default name').closest('[data-slot="tooltip-content"]'),
    ).toHaveAttribute('data-ui', 'Tooltip')
    expect(
      screen.getByText('Custom name').closest('[data-slot="tooltip-content"]'),
    ).toHaveAttribute('data-ui', 'MyTooltip')
  })

  it('takes an open delay without a close delay', async () => {
    render(
      <Tooltip content="Delayed" delay={{open: 0}}>
        <button type="button">Delayed anchor</button>
      </Tooltip>,
    )
    const tooltip = screen.getByText('Delayed').closest('[data-slot="tooltip-content"]')!
    await userEvent.hover(screen.getByRole('button', {name: /Delayed anchor/}))
    await waitFor(() => expect(tooltip).not.toHaveAttribute('hidden'))
  })

  it('makes the trigger a button only when it is one', () => {
    function Field(props: React.ComponentProps<'input'>) {
      return <input aria-label="Field" type="text" {...props} />
    }
    render(
      <>
        <Tooltip content="Tip">
          <button data-testid="button">Button</button>
        </Tooltip>
        <Tooltip content="Tip">
          <button data-testid="submit" type="submit">
            Submit
          </button>
        </Tooltip>
        <Tooltip content="Tip">
          <input aria-label="Plain input" data-testid="plain" />
        </Tooltip>
        <Tooltip content="Tip">
          <input aria-label="Email" data-testid="email" type="email" />
        </Tooltip>
        <Tooltip content="Tip">
          <Field data-testid="component" />
        </Tooltip>
        <Tooltip content="Tip">
          <a data-testid="link" href="/docs">
            Docs
          </a>
        </Tooltip>
        <Tooltip content="Tip">
          <div data-testid="wrapper">Wrapper</div>
        </Tooltip>
      </>,
    )
    const type = (id: string) => screen.getByTestId(id).getAttribute('type')
    expect(type('button')).toBe('button')
    expect(type('submit')).toBe('submit')
    expect(type('plain')).toBe('text')
    expect(type('email')).toBe('email')
    // A component that forwards its props to an input is still a text field
    expect(type('component')).toBe('text')
    expect(type('link')).toBeNull()
    expect(type('wrapper')).toBeNull()
  })

  it('still opens on the focus and hover of a text field trigger', async () => {
    render(
      <Tooltip content="Format: Jan 1, 2000" delay={0}>
        <TextInput aria-label="Date" />
      </Tooltip>,
    )
    const input = screen.getByRole('textbox', {name: 'Date'})
    expect(input).toHaveAttribute('type', 'text')
    const tooltip = screen
      .getByText('Format: Jan 1, 2000')
      .closest('[data-slot="tooltip-content"]')!
    await userEvent.hover(input)
    await waitFor(() => expect(tooltip).not.toHaveAttribute('hidden'))
    expect(input).toHaveAttribute('type', 'text')
  })

  it('stays closed while disabled or without content', async () => {
    render(
      <>
        <Tooltip content="Disabled tip" disabled>
          <button type="button">One</button>
        </Tooltip>
        <Tooltip>
          <button type="button">Two</button>
        </Tooltip>
      </>,
    )
    await userEvent.hover(screen.getByRole('button', {name: 'One'}))
    await userEvent.hover(screen.getByRole('button', {name: 'Two'}))
    // A tooltip that can't open mounts no content, so it doesn't name its trigger either
    expect(screen.queryByText('Disabled tip')).not.toBeInTheDocument()
    expect(document.querySelectorAll('[data-slot="tooltip-content"]')).toHaveLength(0)
    expect(screen.getByRole('button', {name: 'One'})).toBeInTheDocument()
  })
})

describe('Layer registration', () => {
  function Probe() {
    const {isTopLayer} = useLayer()
    return <p>{isTopLayer ? 'parent is top' : 'parent is covered'}</p>
  }

  it('a tooltip that was never opened does not cover its parent layer', async () => {
    render(
      <Layer>
        <Probe />
        <Tooltip content="Tip" delay={0}>
          <button type="button">Hover me</button>
        </Tooltip>
      </Layer>,
    )
    expect(screen.getByText('parent is top')).toBeInTheDocument()

    await userEvent.hover(screen.getByRole('button', {name: 'Hover me'}))
    expect(await screen.findByText('parent is covered')).toBeInTheDocument()

    await userEvent.keyboard('{Escape}')
    expect(await screen.findByText('parent is top')).toBeInTheDocument()
  })

  it('a closed Layer does not register with its parent', () => {
    render(
      <Layer>
        <Probe />
        <Layer open={false}>closed</Layer>
      </Layer>,
    )
    expect(screen.getByText('parent is top')).toBeInTheDocument()
  })
})

describe('Dialog', () => {
  it('renders the header, body and footer and names itself from the header', () => {
    render(
      <Dialog footer={<button type="button">Confirm</button>} header="Delete document" id="dialog">
        <p>Are you sure?</p>
      </Dialog>,
    )
    const dialog = screen.getByRole('dialog', {hidden: true})
    expect(dialog).toHaveAttribute('id', 'dialog')
    expect(document.getElementById(dialog.getAttribute('aria-labelledby')!)).toHaveTextContent(
      'Delete document',
    )
    expect(screen.getByText('Are you sure?')).toBeInTheDocument()
    expect(screen.getByRole('button', {hidden: true, name: 'Confirm'})).toBeInTheDocument()
  })

  it('calls onClose on Escape and on the close button, and stays mounted', async () => {
    const onClose = vi.fn()
    render(
      <Dialog closeButtonLabel="Close dialog" header="Title" id="dialog" onClose={onClose}>
        Body
      </Dialog>,
    )

    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)

    await userEvent.click(screen.getByRole('button', {hidden: true, name: 'Close dialog'}))
    expect(onClose).toHaveBeenCalledTimes(2)
    expect(screen.getByRole('dialog', {hidden: true})).toBeInTheDocument()
  })

  it('hides the close button on request', () => {
    render(
      <Dialog __unstable_hideCloseButton closeButtonLabel="Close dialog" header="Title" id="dialog">
        Body
      </Dialog>,
    )
    expect(
      screen.queryByRole('button', {hidden: true, name: 'Close dialog'}),
    ).not.toBeInTheDocument()
  })

  it('renders portals inside itself, kit and @sanity/ui v4, so they stay in the top layer', () => {
    render(
      <Dialog header="Title" id="dialog">
        <Portal>
          <p>Kit portal</p>
        </Portal>
        <LegacyPortal>
          <p>Legacy portal</p>
        </LegacyPortal>
      </Dialog>,
    )
    const dialog = screen.getByRole('dialog', {hidden: true})
    expect(dialog).toContainElement(screen.getByText('Kit portal'))
    expect(dialog).toContainElement(screen.getByText('Legacy portal'))
  })

  it('passes the content ref the scrolling body', () => {
    const contentRef = {current: null as HTMLDivElement | null}
    render(
      <Dialog contentRef={contentRef} header="Title" id="dialog">
        <p>Body text</p>
      </Dialog>,
    )
    expect(contentRef.current).toContainElement(screen.getByText('Body text'))
  })
})

describe('Dialog ref', () => {
  it('passes the ref the dialog element', () => {
    const ref = {current: null as HTMLDivElement | null}
    render(
      <Dialog header="Title" id="dialog" ref={ref}>
        <p>Body text</p>
      </Dialog>,
    )
    expect(ref.current).toBe(screen.getByRole('dialog', {hidden: true}))
  })
})

describe('Dialog stacking', () => {
  it('gives an inline dialog the z-index of its layer, from zOffset', () => {
    render(
      <Dialog header="Title" id="dialog" position="absolute" zOffset={40}>
        <p>Body text</p>
      </Dialog>,
    )
    expect(screen.getByRole('dialog', {hidden: true}).style.zIndex).toBe('40')
  })
})

describe('ToastProvider', () => {
  function PushButton(props: {id?: string; title: string}) {
    const {push} = useToast()
    return (
      <button
        type="button"
        onClick={() =>
          push({
            closable: true,
            description: 'Details',
            id: props.id,
            status: 'success',
            title: props.title,
          })
        }
      >
        Push {props.title}
      </button>
    )
  }

  it('shows pushed toasts and updates the one with the same id', async () => {
    render(
      <ToastProvider closeLabel="Close">
        <PushButton id="one" title="Saved" />
        <PushButton id="one" title="Saved again" />
      </ToastProvider>,
    )

    await userEvent.click(screen.getByRole('button', {name: 'Push Saved'}))
    expect(await screen.findByText('Saved')).toBeInTheDocument()
    expect(screen.getByText('Details')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', {name: 'Push Saved again'}))
    expect(await screen.findByText('Saved again')).toBeInTheDocument()
    expect(screen.queryByText('Saved')).not.toBeInTheDocument()
  })

  it('throws outside a provider', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<PushButton title="x" />)).toThrow(/useToast/)
    error.mockRestore()
  })
})

describe('Layer', () => {
  function Status(props: {name: string}) {
    const {isTopLayer} = useLayer()
    return <span data-testid={props.name}>{isTopLayer ? 'top' : 'covered'}</span>
  }

  it('is covered while a layer above it is mounted and activates again when it closes', async () => {
    const onActivate = vi.fn()
    function Example() {
      const [open, setOpen] = useState(true)
      return (
        <LayerProvider>
          <Layer onActivate={onActivate}>
            <Status name="parent" />
            {open ? (
              <Layer>
                <Status name="child" />
              </Layer>
            ) : null}
          </Layer>
          <button type="button" onClick={() => setOpen(false)}>
            Close child
          </button>
        </LayerProvider>
      )
    }
    render(<Example />)

    expect(screen.getByTestId('parent')).toHaveTextContent('covered')
    expect(screen.getByTestId('child')).toHaveTextContent('top')
    expect(onActivate).not.toHaveBeenCalled()

    await userEvent.click(screen.getByRole('button', {name: 'Close child'}))

    expect(screen.getByTestId('parent')).toHaveTextContent('top')
    expect(onActivate).toHaveBeenCalledTimes(1)
  })

  it('raises the z-index of nested layers', () => {
    render(
      <LayerProvider>
        <Layer data-testid="outer">
          <Layer data-testid="inner" />
        </Layer>
      </LayerProvider>,
    )
    const outer = Number(screen.getByTestId('outer').style.zIndex)
    const inner = Number(screen.getByTestId('inner').style.zIndex)
    expect(inner).toBeGreaterThan(outer)
  })

  it('throws without a provider', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<Status name="x" />)).toThrow(/useLayer/)
    error.mockRestore()
  })
})

describe('Portal', () => {
  it('renders into the provider element, or the body', async () => {
    const target = document.createElement('div')
    target.dataset.testid = 'target'
    document.body.append(target)

    function Where() {
      const {element} = usePortal()
      return <span>{element === target ? 'provided' : 'default'}</span>
    }

    render(
      <PortalProvider element={target}>
        <Where />
        <Portal>
          <p>Portaled</p>
        </Portal>
      </PortalProvider>,
    )

    expect(screen.getByText('provided')).toBeInTheDocument()
    expect(target).toContainElement(screen.getByText('Portaled'))

    render(
      <Portal>
        <p>Body portal</p>
      </Portal>,
    )
    expect(document.body).toContainElement(screen.getByText('Body portal'))
    target.remove()
  })

  it('reaches the portal a Dialog opened from, through outer', () => {
    const target = document.createElement('div')
    document.body.append(target)

    function Where() {
      const {element, outer} = usePortal()
      return (
        <span>
          {element === target ? 'surface' : 'dialog host'}, outer{' '}
          {outer?.element === target ? 'surface' : 'none'}
        </span>
      )
    }

    render(
      <PortalProvider element={target}>
        <Dialog header="Title" id="outer-dialog" onClose={vi.fn()}>
          <Where />
        </Dialog>
      </PortalProvider>,
    )

    expect(screen.getByText('dialog host, outer surface')).toBeInTheDocument()
    target.remove()
  })

  it('moves a popup with `portal` into the provider element, and leaves it in place without', () => {
    const target = document.createElement('div')
    document.body.append(target)

    render(
      <PortalProvider element={target} __unstable_elements={{named: target}}>
        <Popover content={<p>Portaled popover</p>} open portal>
          <button type="button">Anchor</button>
        </Popover>
        <Popover content={<p>Named popover</p>} open portal="named">
          <button type="button">Named anchor</button>
        </Popover>
        <Popover content={<p>In-place popover</p>} open>
          <button type="button">Other anchor</button>
        </Popover>
      </PortalProvider>,
    )

    expect(target).toContainElement(screen.getByText('Portaled popover'))
    expect(target).toContainElement(screen.getByText('Named popover'))
    expect(target).not.toContainElement(screen.getByText('In-place popover'))
    target.remove()
  })

  it('moves a menu button popup with `popover.portal` into the provider element', async () => {
    const target = document.createElement('div')
    document.body.append(target)

    render(
      <PortalProvider element={target}>
        <MenuButton
          button={<button type="button">Actions</button>}
          id="actions"
          menu={
            <Menu>
              <MenuItem text="Duplicate" />
            </Menu>
          }
          popover={{portal: true}}
        />
      </PortalProvider>,
    )

    await userEvent.click(screen.getByRole('button', {name: 'Actions'}))
    expect(target).toContainElement(screen.getByRole('menu', {hidden: true}))
    target.remove()
  })
})
