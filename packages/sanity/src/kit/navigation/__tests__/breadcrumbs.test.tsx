import {render, screen, within} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {describe, expect, it} from 'vitest'

import {Breadcrumbs, KitRoot} from '../..'

function Crumbs(props: {maxLength?: number; count: number}) {
  return (
    <KitRoot>
      <Breadcrumbs maxLength={props.maxLength}>
        {Array.from({length: props.count}, (_, index) => (
          <span key={index}>crumb {index + 1}</span>
        ))}
      </Breadcrumbs>
    </KitRoot>
  )
}

describe('Breadcrumbs', () => {
  it('lists the crumbs in an ordered list with a hidden separator between them', () => {
    render(<Crumbs count={3} />)

    const list = screen.getByRole('list')
    expect(list.tagName).toBe('OL')
    expect(list).toHaveAttribute('data-ui', 'Breadcrumbs')
    expect(within(list).getAllByText(/crumb/)).toHaveLength(3)
    const separators = list.querySelectorAll('li[aria-hidden="true"]')
    expect(separators).toHaveLength(2)
    expect(separators[0]).toHaveTextContent('/')
  })

  it('renders a custom separator', () => {
    render(
      <KitRoot>
        <Breadcrumbs separator={<b>&gt;</b>}>
          <span>a</span>
          <span>b</span>
        </Breadcrumbs>
      </KitRoot>,
    )

    expect(screen.getByRole('list').querySelector('li[aria-hidden="true"]')).toHaveTextContent('>')
  })

  it('shows every crumb while there are no more than maxLength', () => {
    render(<Crumbs count={4} maxLength={4} />)

    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getAllByText(/crumb/)).toHaveLength(4)
  })

  it('collapses the middle crumbs behind a button that opens them in a popover', async () => {
    const user = userEvent.setup()
    render(<Crumbs count={6} maxLength={4} />)

    // maxLength 4 keeps the first and the last two crumbs next to the button
    const visible = within(screen.getByRole('list', {hidden: false})).getAllByText(/crumb/)
    expect(visible.map((element) => element.textContent)).toEqual(['crumb 1', 'crumb 5', 'crumb 6'])

    const button = screen.getByRole('button', {name: '…'})
    await user.click(button)

    const hidden = await screen.findAllByText(/crumb [234]/, {}, {timeout: 2000})
    expect(hidden.map((element) => element.textContent)).toEqual(['crumb 2', 'crumb 3', 'crumb 4'])
  })
})
