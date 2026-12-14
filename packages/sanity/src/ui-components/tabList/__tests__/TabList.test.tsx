import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {useState} from 'react'
import {describe, expect, it} from 'vitest'

import {Tab} from '../../tab/Tab'
import {TabPanel} from '../../tabPanel/TabPanel'
import {TabList} from '../TabList'

function Tabs() {
  const [selected, setSelected] = useState('first')

  return (
    <>
      <TabList aria-label="Tabs" gap={1}>
        {['first', 'second', 'third'].map((id) => (
          <Tab
            aria-controls={`${id}-panel`}
            id={`${id}-tab`}
            key={id}
            label={id}
            onClick={() => setSelected(id)}
            selected={selected === id}
          />
        ))}
      </TabList>
      {['first', 'second', 'third'].map((id) => (
        <TabPanel
          aria-labelledby={`${id}-tab`}
          hidden={selected !== id}
          id={`${id}-panel`}
          key={id}
        >
          {id} content
        </TabPanel>
      ))}
    </>
  )
}

describe('TabList', () => {
  it('links the tabs and their panels with the ids the call site passes', () => {
    render(<Tabs />)

    const first = screen.getByRole('tab', {name: 'first'})
    expect(first).toHaveAttribute('id', 'first-tab')
    expect(first).toHaveAttribute('aria-controls', 'first-panel')
    expect(first).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel', {name: 'first'})).toHaveAttribute('id', 'first-panel')
    expect(screen.getByRole('tab', {name: 'second'})).toHaveAttribute('aria-selected', 'false')
  })

  it('has only the selected tab in the tab order, and hides the other panels', () => {
    render(<Tabs />)

    expect(screen.getByRole('tab', {name: 'first'})).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('tab', {name: 'second'})).toHaveAttribute('tabindex', '-1')
    expect(screen.getAllByRole('tabpanel')).toHaveLength(1)
  })

  it('moves focus between the tabs with the arrow keys, wrapping at both ends', async () => {
    const user = userEvent.setup()
    render(<Tabs />)

    await user.tab()
    expect(screen.getByRole('tab', {name: 'first'})).toHaveFocus()

    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', {name: 'second'})).toHaveFocus()

    await user.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(screen.getByRole('tab', {name: 'third'})).toHaveFocus()
  })

  it('selects a tab and shows its panel on click', async () => {
    const user = userEvent.setup()
    render(<Tabs />)

    await user.click(screen.getByRole('tab', {name: 'second'}))

    expect(screen.getByRole('tab', {name: 'second'})).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel', {name: 'second'})).toHaveTextContent('second content')
  })
})
