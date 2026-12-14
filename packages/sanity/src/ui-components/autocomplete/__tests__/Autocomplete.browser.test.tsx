import {useState} from 'react'
import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {Autocomplete} from '../Autocomplete'

const OPTIONS = [{value: 'Oslo'}, {value: 'Osaka'}, {value: 'Paris'}]

function Harness(props: {onChange?: (value: string) => void; loading?: boolean}) {
  const [value, setValue] = useState<string | undefined>(undefined)
  return (
    <div style={{padding: 40, width: 320}}>
      <Autocomplete
        aria-label="City"
        id="city"
        loading={props.loading}
        onChange={(next) => {
          setValue(next)
          props.onChange?.(next)
        }}
        openButton
        options={OPTIONS}
        placeholder="Search cities"
        value={value}
      />
    </div>
  )
}

describe('Autocomplete', () => {
  it('filters the options as you type, and selects one with the keyboard', async () => {
    const onChange = vi.fn()
    await render(<Harness onChange={onChange} />)
    const input = page.getByRole('combobox', {name: 'City'})

    await userEvent.click(input)
    await userEvent.type(input, 'os')
    await expect.element(page.getByRole('option', {name: 'Oslo'})).toBeVisible()
    await expect.element(page.getByRole('option', {name: 'Osaka'})).toBeVisible()
    expect(page.getByRole('option', {name: 'Paris'}).elements()).toHaveLength(0)
    await expect.element(input).toHaveAttribute('aria-expanded', 'true')

    await userEvent.keyboard('{ArrowDown}')
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => onChange.mock.calls).toEqual([['Oslo']])
    await expect.element(input).toHaveValue('Oslo')
    await expect.element(page.getByRole('option', {name: 'Osaka'})).not.toBeInTheDocument()
  })

  it('selects an option with the pointer and clears the value', async () => {
    const onChange = vi.fn()
    await render(<Harness onChange={onChange} />)
    const input = page.getByRole('combobox', {name: 'City'})

    await userEvent.click(page.getByRole('button', {name: 'Open'}))
    await userEvent.click(page.getByRole('option', {name: 'Paris'}))
    await expect.poll(() => onChange.mock.calls.at(-1)).toEqual(['Paris'])
    await expect.element(input).toHaveValue('Paris')

    await userEvent.click(page.getByRole('button', {name: 'Clear'}))
    await expect.poll(() => onChange.mock.calls.at(-1)).toEqual([''])
    await expect.element(input).toHaveValue('')
  })

  it('closes the list on Escape', async () => {
    await render(<Harness />)
    const input = page.getByRole('combobox', {name: 'City'})
    await userEvent.click(page.getByRole('button', {name: 'Open'}))
    await expect.element(page.getByRole('option', {name: 'Oslo'})).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(input).toHaveAttribute('aria-expanded', 'false')
    await expect
      .element(page.getByText('Oslo', {exact: true}), {timeout: 3000})
      .not.toBeInTheDocument()
  })

  describe('ARIA', () => {
    it('controls the list it shows, and does not own it', async () => {
      await render(<Harness />)
      const input = page.getByRole('combobox', {name: 'City'})
      await expect.element(input).toHaveAttribute('aria-expanded', 'false')
      expect(input.element().hasAttribute('aria-controls')).toBe(false)

      await userEvent.click(input)
      await userEvent.type(input, 'os')
      await expect.element(input).toHaveAttribute('aria-expanded', 'true')
      const listbox = document.querySelector('[role="listbox"]')!
      expect(input.element().getAttribute('aria-controls')).toBe(listbox.id)
      expect(input.element().hasAttribute('aria-owns')).toBe(false)
    })

    it('is not expanded when nothing matches', async () => {
      await render(<Harness />)
      const input = page.getByRole('combobox', {name: 'City'})
      await userEvent.click(input)
      await userEvent.type(input, 'zzz')
      await expect.element(input).toHaveAttribute('aria-expanded', 'false')
      expect(input.element().hasAttribute('aria-controls')).toBe(false)
      expect(input.element().hasAttribute('aria-activedescendant')).toBe(false)
      expect(document.querySelector('[role="listbox"]')).toBeNull()
    })

    it('points aria-activedescendant at an option that exists, also after the options change', async () => {
      function Replaceable() {
        const [options, setOptions] = useState(OPTIONS)
        return (
          <div style={{padding: 40, width: 320}}>
            <button
              onClick={() => setOptions([{value: 'Bergen'}, {value: 'Tromso'}])}
              type="button"
            >
              Replace
            </button>
            <Autocomplete aria-label="City" id="city" options={options} />
          </div>
        )
      }
      await render(<Replaceable />)
      const input = page.getByRole('combobox', {name: 'City'})
      await userEvent.click(input)
      await userEvent.type(input, 'o')
      await userEvent.keyboard('{ArrowDown}')
      const activeId = () => input.element().getAttribute('aria-activedescendant')
      await expect.poll(() => activeId()).not.toBeNull()
      expect(document.getElementById(activeId()!)).not.toBeNull()

      // The active option is gone with the replaced options: the input no longer points at it
      // Programmatically: a pointer click would take the focus off the input, which closes the list
      ;(page.getByRole('button', {name: 'Replace'}).element() as HTMLElement).click()
      await expect.element(page.getByRole('option', {name: 'Tromso'})).toBeVisible()
      const after = activeId()
      expect(after === null || document.getElementById(after) !== null).toBe(true)
      expect(page.getByRole('option', {name: 'Oslo'}).elements()).toHaveLength(0)
    })

    it('stays expanded for a popover the caller draws, such as a message for no results', async () => {
      await render(
        <div style={{padding: 40, width: 320}}>
          <Autocomplete
            aria-label="City"
            id="city"
            options={[]}
            renderPopover={({content, hidden}) =>
              hidden ? null : <div data-testid="custom-popover">{content ?? 'No results'}</div>
            }
          />
        </div>,
      )
      const input = page.getByRole('combobox', {name: 'City'})
      await userEvent.click(input)
      await userEvent.type(input, 'x')
      await expect.element(page.getByTestId('custom-popover')).toHaveTextContent('No results')
      await expect.element(input).toHaveAttribute('aria-expanded', 'true')
      expect(input.element().hasAttribute('aria-controls')).toBe(false)
    })
  })
})
