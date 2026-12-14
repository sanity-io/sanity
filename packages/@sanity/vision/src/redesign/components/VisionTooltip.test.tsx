import {act, cleanup, fireEvent, render, screen} from '@testing-library/react'
import {Popover} from '@sanity/ui'
import {afterEach, describe, expect, it} from 'vitest'

import {VisionTooltip} from './VisionTooltip'

afterEach(cleanup)

describe('VisionTooltip', () => {
  it('points its trigger at the tooltip', () => {
    render(
      <VisionTooltip content="Copy query">
        <button type="button">Copy</button>
      </VisionTooltip>,
    )
    const target = screen.getByRole('button', {name: 'Copy'}).getAttribute('interestfor')
    expect(target).toBeTruthy()
    expect(document.getElementById(target!)?.textContent).toBe('Copy query')
  })

  it('leaves a disabled tooltip with nothing that can open it, and restores it when enabled', () => {
    const {rerender} = render(
      <VisionTooltip content="Copy query" disabled>
        <button type="button">Copy</button>
      </VisionTooltip>,
    )
    const button = screen.getByRole('button', {name: 'Copy'})
    expect(button.hasAttribute('interestfor')).toBe(false)

    rerender(
      <VisionTooltip content="Copy query">
        <button type="button">Copy</button>
      </VisionTooltip>,
    )
    expect(screen.getByRole('button', {name: 'Copy'})).toBe(button)
    expect(button.hasAttribute('interestfor')).toBe(true)
  })

  it('opens when enabled while the trigger already has focus, and closes when focus leaves', () => {
    const {rerender} = render(
      <VisionTooltip content="Copy value" disabled>
        <button type="button">Copy</button>
      </VisionTooltip>,
    )
    const button = screen.getByRole('button', {name: 'Copy'})
    button.focus()
    rerender(
      <VisionTooltip content="Copy value">
        <button type="button">Copy</button>
      </VisionTooltip>,
    )
    const tip = () => document.getElementById(button.getAttribute('interestfor')!)!
    expect(tip().matches(':popover-open')).toBe(true)
    act(() => {
      button.blur()
    })
    expect(tip().matches(':popover-open')).toBe(false)
  })

  it('opens a menu trigger when it is enabled again while it still has focus', () => {
    const {rerender} = render(
      <Popover id="menu">
        <Popover.Trigger>
          <VisionTooltip content="Actions" disabled>
            <button type="button">Actions</button>
          </VisionTooltip>
        </Popover.Trigger>
        <Popover.Content>
          <div />
        </Popover.Content>
      </Popover>,
    )
    const button = screen.getByRole('button', {name: 'Actions'})
    button.focus()
    rerender(
      <Popover id="menu">
        <Popover.Trigger>
          <VisionTooltip content="Actions">
            <button type="button">Actions</button>
          </VisionTooltip>
        </Popover.Trigger>
        <Popover.Content>
          <div />
        </Popover.Content>
      </Popover>,
    )
    const tip = document.getElementById(button.getAttribute('interestfor')!)!
    expect(tip.matches(':popover-open')).toBe(true)
    rerender(
      <Popover id="menu">
        <Popover.Trigger>
          <VisionTooltip content="Actions" disabled>
            <button type="button">Actions</button>
          </VisionTooltip>
        </Popover.Trigger>
        <Popover.Content>
          <div />
        </Popover.Content>
      </Popover>,
    )
    expect(tip.matches(':popover-open')).toBe(false)
  })

  it('opens when enabled while the pointer is already over the trigger', () => {
    const {rerender} = render(
      <VisionTooltip content="Copy value" disabled>
        <button type="button">Copy</button>
      </VisionTooltip>,
    )
    const button = screen.getByRole('button', {name: 'Copy'})
    // jsdom never matches `:hover`, which is what tells the trigger the pointer is already there
    const matches = button.matches.bind(button)
    Object.defineProperty(button, 'matches', {
      configurable: true,
      value: (selector: string) => selector === ':hover' || matches(selector),
    })
    rerender(
      <VisionTooltip content="Copy value">
        <button type="button">Copy</button>
      </VisionTooltip>,
    )
    const tip = document.getElementById(button.getAttribute('interestfor')!)!
    expect(tip.matches(':popover-open')).toBe(true)
    act(() => {
      Object.defineProperty(button, 'matches', {configurable: true, value: matches})
      fireEvent.pointerLeave(button)
    })
    expect(tip.matches(':popover-open')).toBe(false)
  })

  it('does nothing where the browser has no Popover API, which throws on `:popover-open`', () => {
    const {showPopover, hidePopover} = HTMLElement.prototype
    const {matches} = Element.prototype
    Reflect.deleteProperty(HTMLElement.prototype, 'showPopover')
    Reflect.deleteProperty(HTMLElement.prototype, 'hidePopover')
    Object.defineProperty(Element.prototype, 'matches', {
      configurable: true,
      writable: true,
      value(this: Element, selector: string) {
        if (selector === ':popover-open') {
          throw new SyntaxError(`'${selector}' is not a valid selector`)
        }
        return matches.call(this, selector)
      },
    })
    try {
      const {rerender} = render(
        <VisionTooltip content="Copy value" disabled>
          <button type="button">Copy</button>
        </VisionTooltip>,
      )
      const button = screen.getByRole('button', {name: 'Copy'})
      button.focus()
      expect(() =>
        rerender(
          <VisionTooltip content="Copy value">
            <button type="button">Copy</button>
          </VisionTooltip>,
        ),
      ).not.toThrow()
      expect(button.hasAttribute('interestfor')).toBe(true)
      expect(() =>
        rerender(
          <VisionTooltip content="Copy value" disabled>
            <button type="button">Copy</button>
          </VisionTooltip>,
        ),
      ).not.toThrow()
      expect(button.hasAttribute('interestfor')).toBe(false)
    } finally {
      Object.defineProperty(Element.prototype, 'matches', {
        configurable: true,
        writable: true,
        value: matches,
      })
      HTMLElement.prototype.showPopover = showPopover
      HTMLElement.prototype.hidePopover = hidePopover
    }
  })

  it('still runs the trigger click where the browser has no hidePopover', () => {
    const {hidePopover} = HTMLElement.prototype
    Reflect.deleteProperty(HTMLElement.prototype, 'hidePopover')
    let clicks = 0
    try {
      render(
        <VisionTooltip content="Fetch">
          <button
            onClick={() => {
              clicks += 1
            }}
            type="button"
          >
            Fetch
          </button>
        </VisionTooltip>,
      )
      fireEvent.click(screen.getByRole('button', {name: 'Fetch'}))
      expect(clicks).toBe(1)
    } finally {
      HTMLElement.prototype.hidePopover = hidePopover
    }
  })

  it('keeps the child ref attached when the tooltip content changes', () => {
    const seen: Array<HTMLButtonElement | null> = []
    const ref = (node: HTMLButtonElement | null) => {
      seen.push(node)
    }
    const {rerender} = render(
      <VisionTooltip content="Copy">
        <button ref={ref} type="button">
          Copy
        </button>
      </VisionTooltip>,
    )
    rerender(
      <VisionTooltip content="Copied">
        <button ref={ref} type="button">
          Copied
        </button>
      </VisionTooltip>,
    )
    expect(seen.some((node) => node === null)).toBe(false)
    expect(seen.at(-1)).toBe(screen.getByRole('button', {name: 'Copied'}))
  })

  it('gives the trigger node to the ref of its child and to one passed in triggerProps', () => {
    const childRef: {current: HTMLButtonElement | null} = {current: null}
    const triggerRef: {current: HTMLElement | null} = {current: null}
    render(
      <VisionTooltip content="Copy query" triggerProps={{ref: triggerRef}}>
        <button ref={childRef} type="button">
          Copy
        </button>
      </VisionTooltip>,
    )
    const button = screen.getByRole('button', {name: 'Copy'})
    expect(childRef.current).toBe(button)
    expect(triggerRef.current).toBe(button)
  })
})
