import {SearchIcon} from '@sanity/icons/Search'
import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {useState} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {TextInput} from '../TextInput'

describe('TextInput', () => {
  it('forwards its ref to the input', () => {
    let element: HTMLInputElement | null = null
    render(
      <TextInput
        aria-label="Name"
        ref={(node) => {
          element = node
        }}
      />,
    )

    expect(element).toBe(screen.getByRole('textbox', {name: 'Name'}))
  })

  it('marks the input invalid and sets its custom validity from customValidity', () => {
    const {rerender} = render(<TextInput aria-label="Name" customValidity="Not a name" />)
    const input = screen.getByRole<HTMLInputElement>('textbox', {name: 'Name'})

    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input.validationMessage).toBe('Not a name')

    rerender(<TextInput aria-label="Name" />)

    expect(input).not.toHaveAttribute('aria-invalid')
    expect(input.validationMessage).toBe('')
  })

  it('renders an icon, a prefix and a suffix around the input', () => {
    render(<TextInput aria-label="Site" icon={SearchIcon} prefix="https://" suffix=".com" />)

    expect(screen.getByText('https://')).toBeInTheDocument()
    expect(screen.getByText('.com')).toBeInTheDocument()
    expect(screen.getByRole('textbox', {name: 'Site'})).toHaveAttribute('data-has-icon')
  })

  it('clears through onClear and keeps the focus in the input', async () => {
    const onClear = vi.fn()
    const user = userEvent.setup()

    function Controlled() {
      const [value, setValue] = useState('Ada')

      return (
        <TextInput
          aria-label="Name"
          clearButton
          onChange={(event) => setValue(event.currentTarget.value)}
          onClear={() => {
            onClear()
            setValue('')
          }}
          value={value}
        />
      )
    }
    render(<Controlled />)

    await user.click(screen.getByRole('button'))

    expect(onClear).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('textbox', {name: 'Name'})).toHaveValue('')
    expect(screen.getByRole('textbox', {name: 'Name'})).toHaveFocus()
  })

  it('has no clear button while the input is read only or disabled', () => {
    const {rerender} = render(<TextInput aria-label="Name" clearButton readOnly />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()

    rerender(<TextInput aria-label="Name" clearButton disabled />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
