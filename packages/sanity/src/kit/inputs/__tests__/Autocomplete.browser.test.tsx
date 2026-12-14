import {Activity, useState} from 'react'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {Autocomplete, KitRoot} from '../..'

// The field sits 400px above the window's bottom edge: its 320px popup fits below it, unless the
// boundary takes its 140px at the bottom, when the popup has to open above instead
const INSET_TOP = 120
const INSET_BOTTOM = 140
const OPTIONS = Array.from({length: 60}, (_, index) => ({value: `option-${index}`}))

function Harness(props: {withBoundary: boolean}) {
  const [boundary, setBoundary] = useState<HTMLElement | null>(null)
  return (
    <KitRoot>
      <div
        ref={setBoundary}
        style={{bottom: INSET_BOTTOM, left: 0, position: 'fixed', right: 0, top: INSET_TOP}}
      />
      {boundary && (
        <div style={{left: 40, position: 'fixed', top: window.innerHeight - 400, width: 280}}>
          <Autocomplete
            aria-label="Search"
            id="search"
            options={OPTIONS}
            popupBoundary={props.withBoundary ? boundary : undefined}
            popupRef={(node) => {
              if (node) node.dataset.testid = 'popup'
            }}
          />
        </div>
      )}
    </KitRoot>
  )
}

function popupBottomGap() {
  const popup = document.querySelector<HTMLElement>('[data-testid="popup"]')
  if (!popup) throw new Error('No popup')
  return window.innerHeight - popup.getBoundingClientRect().bottom
}

describe('Autocomplete popupBoundary', () => {
  test('keeps the popup clear of the window space the boundary leaves out', async () => {
    await render(<Harness withBoundary />)
    await userEvent.click(page.getByRole('combobox', {name: 'Search'}))
    await userEvent.keyboard('option')
    await expect.element(page.getByRole('option').first()).toBeVisible()

    await expect.poll(popupBottomGap).toBeGreaterThanOrEqual(INSET_BOTTOM)
  })

  test('without a boundary the popup reaches the window edge', async () => {
    await render(<Harness withBoundary={false} />)
    await userEvent.click(page.getByRole('combobox', {name: 'Search'}))
    await userEvent.keyboard('option')
    await expect.element(page.getByRole('option').first()).toBeVisible()

    await expect.poll(popupBottomGap).toBeLessThan(INSET_BOTTOM)
  })
})

const FRUIT = [{value: 'apple'}, {value: 'pear'}, {value: 'plum'}]

function Dismissable(props: {queries: (string | null)[]; readOnly?: boolean}) {
  return (
    <KitRoot>
      <Autocomplete
        aria-label="Fruit"
        id="fruit"
        onQueryChange={(query) => props.queries.push(query)}
        openButton
        options={FRUIT}
        readOnly={props.readOnly}
        value="apple"
      />
      <button style={{bottom: 8, position: 'fixed', right: 8}} type="button">
        Elsewhere
      </button>
    </KitRoot>
  )
}

describe('Autocomplete dismissal', () => {
  test('Escape drops the typed query and shows the selected value again, as in v4', async () => {
    const queries: (string | null)[] = []
    await render(<Dismissable queries={queries} />)
    const input = page.getByRole('combobox', {name: 'Fruit'})
    await userEvent.clear(input)
    await userEvent.keyboard('pe')
    await expect.element(input).toHaveValue('pe')

    await userEvent.keyboard('{Escape}')
    await expect.element(input).toHaveValue('apple')
    expect(queries.at(-1)).toBeNull()
  })

  test('moving focus away drops the typed query, as in v4', async () => {
    const queries: (string | null)[] = []
    await render(<Dismissable queries={queries} />)
    const input = page.getByRole('combobox', {name: 'Fruit'})
    await userEvent.clear(input)
    await userEvent.keyboard('pe')

    await userEvent.click(page.getByRole('button', {name: 'Elsewhere'}))
    await expect.element(input).toHaveValue('apple')
    expect(queries.at(-1)).toBeNull()
  })

  test('a field hidden right after losing focus drops the query too', async () => {
    const queries: (string | null)[] = []
    function Hideable() {
      const [hidden, setHidden] = useState(false)
      return (
        <KitRoot>
          <Activity mode={hidden ? 'hidden' : 'visible'}>
            <Autocomplete
              aria-label="Fruit"
              id="fruit"
              onQueryChange={(query) => queries.push(query)}
              options={FRUIT}
              value="apple"
            />
          </Activity>
          <button
            onClick={() => setHidden((current) => !current)}
            style={{bottom: 8, position: 'fixed', right: 8}}
            type="button"
          >
            Toggle
          </button>
        </KitRoot>
      )
    }
    await render(<Hideable />)
    const input = page.getByRole('combobox', {name: 'Fruit'})
    await userEvent.clear(input)
    await userEvent.keyboard('pe')

    // The click blurs the field and hides it in the same task, before the blur check runs
    await userEvent.click(page.getByRole('button', {name: 'Toggle'}))
    await userEvent.click(page.getByRole('button', {name: 'Toggle'}))
    await expect.element(input).toHaveValue('apple')
    expect(queries.at(-1)).toBeNull()
  })

  test('keeps the last value its caller gave while the caller passes none, as v4 does', async () => {
    function FreeText() {
      const [text, setText] = useState('')
      const [focused, setFocused] = useState(false)
      return (
        <KitRoot>
          <Autocomplete
            aria-label="Key"
            id="key"
            onBlur={() => setFocused(false)}
            onFocus={() => setFocused(true)}
            onQueryChange={(query) => {
              if (query !== null) setText(query)
            }}
            options={FRUIT}
            value={focused ? undefined : text}
          />
          <button style={{bottom: 8, position: 'fixed', right: 8}} type="button">
            Elsewhere
          </button>
        </KitRoot>
      )
    }
    await render(<FreeText />)
    const input = page.getByRole('combobox', {name: 'Key'})
    await userEvent.click(input)
    await userEvent.keyboard('audience')
    await userEvent.click(page.getByRole('button', {name: 'Elsewhere'}))
    await expect.element(input).toHaveValue('audience')

    await userEvent.click(input)
    await userEvent.keyboard('2')
    await expect.element(input).toHaveValue('audience2')
  })

  test('a read-only field has no open button', async () => {
    await render(<Dismissable queries={[]} readOnly />)
    await expect.element(page.getByRole('combobox', {name: 'Fruit'})).toBeVisible()
    expect(page.getByRole('button', {name: 'Open'}).elements()).toHaveLength(0)
  })
})
