import {render, screen} from '@testing-library/react'
import {type Ref, type RefObject} from 'react'
import {describe, expect, it} from 'vitest'

import {useCustomValidity} from '../useCustomValidity'

function Select(props: {message?: string; ref?: Ref<HTMLSelectElement>}) {
  const ref = useCustomValidity(props.message, props.ref)
  return (
    <select aria-label="Select" ref={ref}>
      <option>One</option>
    </select>
  )
}

function Radio(props: {message?: string; ref?: Ref<HTMLInputElement>}) {
  const ref = useCustomValidity(props.message, props.ref)
  return <input aria-label="Radio" ref={ref} type="radio" />
}

function TextInput(props: {message?: string; replaceKey?: string; ref?: Ref<HTMLInputElement>}) {
  const ref = useCustomValidity(props.message, props.ref)
  return <input aria-label="Text" key={props.replaceKey} ref={ref} />
}

describe('useCustomValidity', () => {
  it('sets the message on a select', () => {
    render(<Select message="Pick one" />)
    expect(screen.getByLabelText('Select')).toHaveProperty('validationMessage', 'Pick one')
    expect(screen.getByLabelText('Select')).toBeInvalid()
  })

  it('sets the message on a radio', () => {
    render(<Radio message="Pick one" />)
    expect(screen.getByLabelText('Radio')).toHaveProperty('validationMessage', 'Pick one')
  })

  it('clears the message when it goes away or is empty', () => {
    const {rerender} = render(<TextInput message="Required" />)
    expect(screen.getByLabelText('Text')).toBeInvalid()

    rerender(<TextInput message={undefined} />)
    expect(screen.getByLabelText('Text')).toBeValid()

    rerender(<TextInput message="Required" />)
    expect(screen.getByLabelText('Text')).toBeInvalid()

    rerender(<TextInput message="" />)
    expect(screen.getByLabelText('Text')).toBeValid()
  })

  it('sets the message again on an element React replaces, and forwards the new element', () => {
    const ref: RefObject<HTMLInputElement | null> = {current: null}
    const {rerender} = render(<TextInput message="Required" ref={ref} replaceKey="a" />)
    const first = screen.getByLabelText('Text')
    expect(ref.current).toBe(first)

    rerender(<TextInput message="Required" ref={ref} replaceKey="b" />)
    const second = screen.getByLabelText('Text')
    expect(second).not.toBe(first)
    expect(second).toBeInvalid()
    expect(ref.current).toBe(second)
  })

  it('forwards the element to a callback ref', () => {
    const received: Array<HTMLSelectElement | null> = []
    render(<Select message="Pick one" ref={(node) => void received.push(node)} />)
    expect(received.at(-1)).toBe(screen.getByLabelText('Select'))
  })
})
