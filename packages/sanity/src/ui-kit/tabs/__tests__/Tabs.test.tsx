import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {useState} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {Tab} from '../Tab'
import {TabList} from '../TabList'
import {TabPanel} from '../TabPanel'

function Example(props: {onSelect?: (id: string) => void; disabledIds?: string[]}) {
  const [selected, setSelected] = useState('one')
  const ids = ['one', 'two', 'three']
  return (
    <div>
      <TabList gap={1} data-testid="tabs">
        {ids.map((id) => (
          <Tab
            aria-controls={`${id}-panel`}
            disabled={props.disabledIds?.includes(id)}
            id={`${id}-tab`}
            key={id}
            label={`Tab ${id}`}
            onClick={() => {
              setSelected(id)
              props.onSelect?.(id)
            }}
            selected={selected === id}
          />
        ))}
      </TabList>
      {ids.map((id) => (
        <TabPanel
          aria-labelledby={`${id}-tab`}
          hidden={selected !== id}
          id={`${id}-panel`}
          key={id}
        >
          Panel {id}
        </TabPanel>
      ))}
    </div>
  )
}

describe('Tabs', () => {
  it('marks the selected tab and wires the tabs to their panels', () => {
    render(<Example />)
    expect(screen.getByRole('tablist')).toHaveAttribute('data-ui', 'TabList')
    const one = screen.getByRole('tab', {name: 'Tab one'})
    const two = screen.getByRole('tab', {name: 'Tab two'})
    expect(one).toHaveAttribute('aria-selected', 'true')
    expect(one).toHaveAttribute('tabindex', '0')
    expect(one).toHaveAttribute('aria-controls', 'one-panel')
    expect(one).toHaveAttribute('id', 'one-tab')
    expect(one).toHaveAttribute('data-selected')
    expect(two).toHaveAttribute('aria-selected', 'false')
    expect(two).toHaveAttribute('tabindex', '-1')
    expect(two).not.toHaveAttribute('data-selected')

    const panel = screen.getByRole('tabpanel', {name: 'Tab one'})
    expect(panel).toHaveAttribute('id', 'one-panel')
    expect(panel).toHaveAttribute('tabindex', '0')
    expect(panel).toHaveTextContent('Panel one')
    expect(screen.queryByText('Panel two')).not.toBeVisible()
  })

  it('selects a tab by pressing it', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<Example onSelect={onSelect} />)
    await user.click(screen.getByRole('tab', {name: 'Tab two'}))
    expect(onSelect).toHaveBeenCalledWith('two')
    expect(screen.getByRole('tab', {name: 'Tab two'})).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel', {name: 'Tab two'})).toHaveTextContent('Panel two')
  })

  it('moves the focus with the arrow keys, wrapping at the ends, without selecting', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<Example onSelect={onSelect} />)
    const one = screen.getByRole('tab', {name: 'Tab one'})
    const two = screen.getByRole('tab', {name: 'Tab two'})
    const three = screen.getByRole('tab', {name: 'Tab three'})

    await user.tab()
    expect(one).toHaveFocus()

    await user.keyboard('{ArrowRight}')
    await waitFor(() => expect(two).toHaveFocus())
    await user.keyboard('{ArrowRight}')
    await waitFor(() => expect(three).toHaveFocus())
    await user.keyboard('{ArrowRight}')
    await waitFor(() => expect(one).toHaveFocus())
    await user.keyboard('{ArrowLeft}')
    await waitFor(() => expect(three).toHaveFocus())
    expect(onSelect).not.toHaveBeenCalled()
    expect(one).toHaveAttribute('aria-selected', 'true')

    await user.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledWith('three')
  })

  it('leaves the list on Tab, to the panel', async () => {
    const user = userEvent.setup()
    render(<Example />)
    await user.tab()
    await user.tab()
    expect(screen.getByRole('tabpanel')).toHaveFocus()
  })

  it('does not select a disabled tab', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<Example disabledIds={['two']} onSelect={onSelect} />)
    await user.click(screen.getByRole('tab', {name: 'Tab two'}))
    expect(onSelect).not.toHaveBeenCalled()
    expect(screen.getByRole('tab', {name: 'Tab two'})).toHaveAttribute('data-disabled')
  })

  it('focuses a tab that is given `focused`', () => {
    function Focused() {
      return (
        <TabList>
          <Tab aria-controls="a" id="a-tab" label="A" selected />
          <Tab aria-controls="b" focused id="b-tab" label="B" />
        </TabList>
      )
    }
    render(<Focused />)
    expect(screen.getByRole('tab', {name: 'B'})).toHaveFocus()
  })

  it('renders icons, and a tab outside a list', () => {
    render(
      <Tab
        aria-controls="x"
        icon={() => <svg data-testid="icon" />}
        iconRight={<svg data-testid="icon-right" />}
        id="x-tab"
        label="Lonely"
        selected
        tone="primary"
      />,
    )
    expect(screen.getByRole('tab', {name: 'Lonely'})).toHaveAttribute('data-tone', 'primary')
    expect(screen.getByTestId('icon')).toBeInTheDocument()
    expect(screen.getByTestId('icon-right')).toBeInTheDocument()
  })

  it('takes a half gap and passes DOM props to the list', () => {
    render(
      <TabList gap={0.5} data-testid="half">
        <Tab aria-controls="a" id="a-tab" label="A" selected />
      </TabList>,
    )
    expect(screen.getByTestId('half')).toHaveAttribute('data-half-gap')
  })
})
