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
})
