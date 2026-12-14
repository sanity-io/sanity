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

  describe('toggling adornments', () => {
    function Toggles({
      customValidity,
      on,
      onRef,
    }: {
      customValidity?: string
      on: boolean
      onRef: (node: HTMLInputElement | null) => void
    }) {
      return (
        <TextInput
          aria-label="Name"
          clearButton={on}
          customValidity={customValidity}
          icon={on ? SearchIcon : undefined}
          iconRight={on ? SearchIcon : undefined}
          prefix={on ? 'https://' : undefined}
          ref={onRef}
          suffix={on ? '.com' : undefined}
        />
      )
    }

    it('keeps the same input, its focus, its validity and its ref', () => {
      const refs: Array<HTMLInputElement | null> = []
      const onRef = (node: HTMLInputElement | null) => {
        refs.push(node)
      }
      const {rerender} = render(<Toggles customValidity="Not a name" on={false} onRef={onRef} />)
      const input = screen.getByRole<HTMLInputElement>('textbox', {name: 'Name'})
      input.focus()
      expect(input).toHaveFocus()

      for (const on of [true, false, true]) {
        rerender(<Toggles customValidity="Not a name" on={on} onRef={onRef} />)

        expect(screen.getByRole('textbox', {name: 'Name'})).toBe(input)
        expect(input).toHaveFocus()
        expect(input.validationMessage).toBe('Not a name')
        expect(input).toHaveAttribute('aria-invalid', 'true')
      }
      expect(new Set(refs.filter(Boolean))).toEqual(new Set([input]))
    })

    it('keeps following the input when the validity message changes at the same time', () => {
      const onRef = vi.fn()
      const {rerender} = render(<Toggles customValidity="First" on={false} onRef={onRef} />)
      const input = screen.getByRole<HTMLInputElement>('textbox', {name: 'Name'})

      rerender(<Toggles customValidity="Second" on onRef={onRef} />)

      expect(screen.getByRole('textbox', {name: 'Name'})).toBe(input)
      expect(input.validationMessage).toBe('Second')
    })

    it('hands the forwarded ref the current element after a ref change', () => {
      let first: HTMLInputElement | null = null
      let second: HTMLInputElement | null = null
      const {rerender} = render(
        <Toggles
          on={false}
          onRef={(node) => {
            first = node
          }}
        />,
      )
      const input = screen.getByRole('textbox', {name: 'Name'})

      rerender(
        <Toggles
          on
          onRef={(node) => {
            second = node
          }}
        />,
      )

      expect(first).toBe(null)
      expect(second).toBe(input)
    })
  })
})
