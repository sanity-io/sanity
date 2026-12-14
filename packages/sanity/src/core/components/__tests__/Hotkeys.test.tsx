import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import {Hotkeys, type HotkeysProps} from '../Hotkeys'

function renderHotkeys(props: HotkeysProps) {
  render(<Hotkeys data-testid="hotkeys" keys={['Ctrl', 'K']} {...props} />)
  return screen.getByTestId('hotkeys')
}

describe('Hotkeys', () => {
  it('renders one key element for each key', () => {
    const element = renderHotkeys({keys: ['Ctrl', 'Shift', 'K']})
    expect(element.querySelectorAll('kbd')).toHaveLength(3)
  })

  it('renders nothing without keys', () => {
    render(<Hotkeys data-testid="hotkeys" keys={[]} />)
    expect(screen.queryByTestId('hotkeys')).not.toBeInTheDocument()
  })

  it('takes the layout props of the v4 component without leaking them to the DOM', () => {
    const element = renderHotkeys({
      fontSize: 1,
      gap: 2,
      padding: 3,
      radius: 'full',
      className: 'consumer-class',
      id: 'consumer-id',
    })

    for (const attribute of ['gap', 'padding', 'radius', 'fontsize', 'fontSize', 'space']) {
      expect(element).not.toHaveAttribute(attribute)
    }
    expect(element).toHaveClass('consumer-class')
    expect(element).toHaveAttribute('id', 'consumer-id')

    // `gap` spaces the keys, the others reach the keys through the theme variables they read
    expect(element.style.gap).toBe('8px')
    expect(element.style.getPropertyValue('--spacing-1')).toBe('12px')
    expect(element.style.getPropertyValue('--radius-inner')).toBe('9999px')
    expect(element.style.getPropertyValue('--text-supporting-size')).toBe(
      'var(--sanity-font-text-1-font-size)',
    )
  })

  it('spaces the keys by half a step unless told otherwise', () => {
    expect(renderHotkeys({}).style.gap).toBe('2px')
  })

  it('takes a list of values, one for each breakpoint', () => {
    // The test environment's media queries never match, so the first breakpoint applies
    const element = renderHotkeys({gap: [1, 4], padding: [2, 5]})
    expect(element.style.gap).toBe('4px')
    expect(element.style.getPropertyValue('--spacing-1')).toBe('8px')
  })

  it('keeps the style the caller sets', () => {
    const element = renderHotkeys({gap: 2, style: {gap: 20, marginTop: 4}})
    expect(element.style.gap).toBe('20px')
    expect(element.style.marginTop).toBe('4px')
  })
})
