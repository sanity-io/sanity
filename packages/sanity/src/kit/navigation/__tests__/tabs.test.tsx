import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {useState} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {Tab, TabList, TabPanel} from '..'

function Example(props: {onSelect?: (id: string) => void}) {
  const [selected, setSelected] = useState('one')
  const select = (id: string) => {
    props.onSelect?.(id)
    setSelected(id)
  }
  return (
    <>
      <TabList aria-label="Sections">
        <Tab
          aria-controls="panel-one"
          id="one"
          label="One"
          onClick={() => select('one')}
          selected={selected === 'one'}
        />
        <Tab
          aria-controls="panel-two"
          id="two"
          label="Two"
          onClick={() => select('two')}
          selected={selected === 'two'}
        />
        <Tab
          aria-controls="panel-three"
          disabled
          id="three"
          label="Three"
          onClick={() => select('three')}
          selected={selected === 'three'}
        />
      </TabList>
      <TabPanel aria-labelledby="one" hidden={selected !== 'one'} id="panel-one">
        First panel
      </TabPanel>
      <TabPanel aria-labelledby="two" hidden={selected !== 'two'} id="panel-two">
        Second panel
      </TabPanel>
    </>
  )
}

describe('data-ui', () => {
  it('is the kit default, and a caller replaces it on the list and the tab', () => {
    render(
      <>
        <TabList aria-label="Default">
          <Tab aria-controls="panel-a" id="a" label="A" selected />
        </TabList>
        <TabList aria-label="Custom" data-ui="MyList">
          <Tab aria-controls="panel-b" data-ui="MyTab" id="b" label="B" selected />
        </TabList>
      </>,
    )
    expect(screen.getByRole('tablist', {name: 'Default'})).toHaveAttribute('data-ui', 'TabList')
    expect(screen.getByRole('tab', {name: 'A'})).toHaveAttribute('data-ui', 'Tab')
    expect(screen.getByRole('tablist', {name: 'Custom'})).toHaveAttribute('data-ui', 'MyList')
    expect(screen.getByRole('tab', {name: 'B'})).toHaveAttribute('data-ui', 'MyTab')
  })
})

describe('TabList and Tab', () => {
  it('marks the tab whose selected prop is true', () => {
    render(<Example />)
    expect(screen.getByRole('tablist', {name: 'Sections'})).toBeInTheDocument()
    expect(screen.getByRole('tab', {name: 'One'})).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', {name: 'Two'})).toHaveAttribute('aria-selected', 'false')
  })

  it('keeps the ids and aria-controls the caller gives the tab', () => {
    render(<Example />)
    const tab = screen.getByRole('tab', {name: 'Two'})
    expect(tab).toHaveAttribute('id', 'two')
    expect(tab).toHaveAttribute('aria-controls', 'panel-two')
  })

  it('runs onClick once on a click and follows the caller moving selected', async () => {
    const onSelect = vi.fn()
    render(<Example onSelect={onSelect} />)

    await userEvent.click(screen.getByRole('tab', {name: 'Two'}))

    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenCalledWith('two')
    expect(screen.getByRole('tab', {name: 'Two'})).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', {name: 'One'})).toHaveAttribute('aria-selected', 'false')
  })

  it('moves focus with the arrow keys without selecting, and selects on Enter', async () => {
    const onSelect = vi.fn()
    render(<Example onSelect={onSelect} />)

    await userEvent.tab()
    expect(screen.getByRole('tab', {name: 'One'})).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', {name: 'Two'})).toHaveFocus()
    expect(onSelect).not.toHaveBeenCalled()

    await userEvent.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenCalledWith('two')
    expect(screen.getByRole('tab', {name: 'Two'})).toHaveAttribute('aria-selected', 'true')
  })

  it('does not select a disabled tab', async () => {
    const onSelect = vi.fn()
    render(<Example onSelect={onSelect} />)
    await userEvent.click(screen.getByRole('tab', {name: 'Three'}))
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('selects nothing while no tab is selected', () => {
    render(
      <TabList aria-label="None">
        <Tab aria-controls="a" id="a" label="A" />
        <Tab aria-controls="b" id="b" label="B" />
      </TabList>,
    )
    expect(screen.getAllByRole('tab').map((tab) => tab.getAttribute('aria-selected'))).toEqual([
      'false',
      'false',
    ])
  })
})

describe('TabList selection', () => {
  function Wrapped(props: {children: React.ReactNode}) {
    return <>{props.children}</>
  }

  it('finds a selected Tab inside a Fragment or another component', () => {
    render(
      <TabList aria-label="Wrapped">
        <>
          <Tab aria-controls="a" id="a" label="A" />
          <Tab aria-controls="b" id="b" label="B" selected />
        </>
        <Wrapped>
          <Tab aria-controls="c" id="c" label="C" />
        </Wrapped>
      </TabList>,
    )
    expect(screen.getAllByRole('tab').map((tab) => tab.getAttribute('aria-selected'))).toEqual([
      'false',
      'true',
      'false',
    ])
  })

  it('follows the selection as a wrapped Tab moves it', async () => {
    function Moves() {
      const [selected, setSelected] = useState('a')
      return (
        <TabList aria-label="Moves">
          {['a', 'b'].map((id) => (
            <Wrapped key={id}>
              <Tab
                aria-controls={id}
                id={id}
                label={id.toUpperCase()}
                onClick={() => setSelected(id)}
                selected={selected === id}
              />
            </Wrapped>
          ))}
        </TabList>
      )
    }
    render(<Moves />)
    expect(screen.getByRole('tab', {name: 'A'})).toHaveAttribute('aria-selected', 'true')

    await userEvent.click(screen.getByRole('tab', {name: 'B'}))

    expect(screen.getByRole('tab', {name: 'B'})).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', {name: 'A'})).toHaveAttribute('aria-selected', 'false')
  })

  it('selects nothing again when the selected Tab goes away', () => {
    const {rerender} = render(
      <TabList aria-label="Gone">
        <Tab aria-controls="a" id="a" label="A" selected />
        <Tab aria-controls="b" id="b" label="B" />
      </TabList>,
    )
    rerender(
      <TabList aria-label="Gone">
        <Tab aria-controls="b" id="b" label="B" />
      </TabList>,
    )
    expect(screen.getByRole('tab', {name: 'B'})).toHaveAttribute('aria-selected', 'false')
  })
})

describe('Tab extras', () => {
  it('renders iconRight after the label', () => {
    render(
      <TabList aria-label="Icons">
        <Tab
          aria-controls="a"
          iconRight={<svg data-testid="icon-right" />}
          id="a"
          label="A"
          muted
          selected
        />
      </TabList>,
    )
    const tab = screen.getByRole('tab', {name: 'A'})
    expect(tab.lastElementChild).toContainElement(screen.getByTestId('icon-right'))
    expect(tab).not.toHaveAttribute('muted')
  })
})

describe('Tab children', () => {
  it('renders its children as the content, which name the tab', () => {
    render(
      <TabList aria-label="Children">
        <Tab aria-controls="a" id="a" selected>
          <span>Custom content</span>
        </Tab>
      </TabList>,
    )
    expect(screen.getByRole('tab', {name: 'Custom content'})).toBeInTheDocument()
  })
})

describe('Tab outside a TabList', () => {
  it('renders as a lone tab and runs its onClick', async () => {
    const onClick = vi.fn()
    render(
      <>
        <Tab aria-controls="a" id="a" label="Lone" onClick={onClick} selected />
        <Tab aria-controls="b" id="b" label="Other" />
      </>,
    )
    expect(screen.getByRole('tab', {name: 'Lone'})).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', {name: 'Other'})).toHaveAttribute('aria-selected', 'false')

    await userEvent.click(screen.getByRole('tab', {name: 'Lone'}))
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})

describe('TabPanel', () => {
  it('is a tabpanel paired to its tab by id, hidden with the hidden prop', () => {
    render(<Example />)
    const panel = screen.getByRole('tabpanel')
    expect(panel).toHaveAttribute('id', 'panel-one')
    expect(panel).toHaveAttribute('aria-labelledby', 'one')
    expect(screen.queryByRole('tabpanel', {name: 'Two'})).not.toBeInTheDocument()
  })

  it('takes the layout props of a Box as styles, not attributes', () => {
    render(
      <TabPanel aria-labelledby="one" height="fill" id="panel" overflow="auto" padding={4}>
        Content
      </TabPanel>,
    )
    const panel = screen.getByRole('tabpanel')
    expect(panel).not.toHaveAttribute('height')
    expect(panel).not.toHaveAttribute('overflow')
    expect(panel).not.toHaveAttribute('padding')
    expect(panel).toHaveAttribute('data-ui', 'TabPanel')
    expect(panel.className).not.toBe('')
  })

  it('hides itself with the hidden prop while it takes layout props', () => {
    render(
      <TabPanel aria-labelledby="one" height="fill" hidden id="panel">
        Content
      </TabPanel>,
    )
    expect(screen.getByRole('tabpanel', {hidden: true})).toHaveAttribute('hidden')
  })
})

describe('TabList layout', () => {
  it('takes the flex item shorthand as a style, not an attribute', () => {
    render(
      <TabList aria-label="Flexing" flex={1}>
        <Tab aria-controls="a" id="a" label="A" />
      </TabList>,
    )
    expect(screen.getByRole('tablist', {name: 'Flexing'})).not.toHaveAttribute('flex')
  })
})
