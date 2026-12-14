import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {Button} from '../../button/Button'
import {TooltipDelayGroupProvider} from '../../tooltipDelayGroupProvider/TooltipDelayGroupProvider'
import {Tooltip} from '../Tooltip'

describe('Tooltip', () => {
  it('opens after the delay on hover, over any trigger element, and closes when the pointer leaves', async () => {
    await render(
      <div style={{padding: 80}}>
        <Tooltip content="Publish this document">
          <div data-testid="trigger">Hover me</div>
        </Tooltip>
        <span data-testid="elsewhere">elsewhere</span>
      </div>,
    )

    await userEvent.hover(page.getByTestId('trigger'))
    await expect.element(page.getByRole('tooltip'), {timeout: 3000}).toBeVisible()
    expect(document.querySelector('[role="tooltip"]')?.matches(':popover-open')).toBe(true)
    expect(page.getByTestId('trigger').element().getAttribute('aria-describedby')).toBe(
      document.querySelector('[role="tooltip"]')?.id,
    )

    await userEvent.hover(page.getByTestId('elsewhere'))
    await expect.poll(() => document.querySelector('[role="tooltip"]')).toBeNull()
  })

  it('does not open when disabled', async () => {
    await render(
      <Tooltip content="Nope" disabled>
        <button type="button">Hover me</button>
      </Tooltip>,
    )
    await userEvent.hover(page.getByRole('button'))
    await new Promise((resolve) => setTimeout(resolve, 700))
    expect(document.querySelector('[role="tooltip"]')).toBeNull()
  })

  it('opens at once for the next tooltip in a delay group', async () => {
    await render(
      <TooltipDelayGroupProvider>
        <div style={{padding: 80, display: 'flex', gap: 8}}>
          <Tooltip content="First">
            <button type="button">One</button>
          </Tooltip>
          <Tooltip content="Second">
            <button type="button">Two</button>
          </Tooltip>
        </div>
      </TooltipDelayGroupProvider>,
    )
    await userEvent.hover(page.getByRole('button', {name: 'One'}))
    await expect.element(page.getByText('First'), {timeout: 3000}).toBeVisible()

    await userEvent.hover(page.getByRole('button', {name: 'Two'}))
    const started = performance.now()
    await expect.element(page.getByText('Second'), {timeout: 3000}).toBeVisible()
    expect(performance.now() - started).toBeLessThan(350)
  })

  it('opens on keyboard focus of a Button with a tooltip, and describes the button itself', async () => {
    await render(
      <div style={{padding: 80}}>
        <button type="button">Before</button>
        <Button
          aria-describedby="existing-hint"
          text="Save"
          tooltipProps={{content: 'Saves the document'}}
        />
        <span id="existing-hint">Hint</span>
      </div>,
    )
    page.getByRole('button', {name: 'Before'}).element().focus()
    await userEvent.tab()
    const save = page.getByRole('button', {name: 'Save'})
    await expect.element(save).toHaveFocus()
    await expect.element(page.getByRole('tooltip'), {timeout: 3000}).toBeVisible()

    const tooltipId = document.querySelector('[role="tooltip"]')!.id
    const describedBy = save.element().getAttribute('aria-describedby')?.split(' ')
    expect(describedBy).toEqual(['existing-hint', tooltipId])

    await userEvent.tab()
    await expect.poll(() => document.querySelector('[role="tooltip"]')).toBeNull()
    expect(save.element().getAttribute('aria-describedby')).toBe('existing-hint')
  })

  it('keeps the tooltip of a disabled control when it is pressed', async () => {
    await render(
      <div style={{padding: 80}}>
        <Tooltip content="Why it is disabled">
          <div>
            <button aria-disabled="true" type="button">
              Delete
            </button>
          </div>
        </Tooltip>
      </div>,
    )
    await userEvent.click(page.getByRole('button', {name: 'Delete'}), {force: true})
    await expect.element(page.getByRole('tooltip'), {timeout: 3000}).toBeVisible()
  })
})
