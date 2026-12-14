import {AddIcon} from '@sanity/icons/Add'
import {act, fireEvent, render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {
  Avatar,
  AvatarCounter,
  AvatarStack,
  Badge,
  Breadcrumbs,
  CodeSkeleton,
  HeadingSkeleton,
  Icon,
  LabelSkeleton,
  Skeleton,
  Spinner,
  TextSkeleton,
  VisuallyHidden,
} from '..'

function ui(name: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(`[data-ui="${name}"]`)
  if (!element) throw new Error(`No element with data-ui="${name}"`)
  return element
}

afterEach(() => {
  vi.useRealTimers()
})

describe('Icon', () => {
  it('renders the icon hidden from assistive technology, at size 2', () => {
    render(<Icon icon={AddIcon} />)
    const icon = ui('Icon')
    expect(icon.tagName).toBe('svg')
    expect(icon).toHaveAttribute('aria-hidden', 'true')
    expect(icon).toHaveAttribute('data-size', '2')
  })

  it('is exposed when it has a label', () => {
    render(<Icon aria-label="Add" icon={AddIcon} />)
    expect(ui('Icon')).not.toHaveAttribute('aria-hidden')
    expect(ui('Icon')).toHaveAttribute('aria-label', 'Add')
  })

  it('takes an element, and merges its class name', () => {
    render(<Icon className="mine" icon={<AddIcon className="theirs" />} />)
    expect(ui('Icon')).toHaveClass('mine', 'theirs')
  })

  it('maps size, tone, muted and trim to data attributes', () => {
    render(<Icon icon={AddIcon} muted size={[1, 3]} tone="positive" trim />)
    const icon = ui('Icon')
    expect(icon).toHaveAttribute('data-size', '1,3')
    expect(icon).toHaveAttribute('data-tone', 'positive')
    expect(icon).toHaveAttribute('data-muted')
    expect(icon).toHaveAttribute('data-trim')
  })

  it('puts the margins of a trimmed icon on a span around it, because the trim is a margin', () => {
    render(<Icon icon={AddIcon} marginX={2} trim />)
    const wrapper = ui('Icon')
    expect(wrapper.tagName).toBe('SPAN')
    expect(wrapper.querySelector('svg')).not.toBeNull()
  })

  it('does not wrap an icon with margins that is not trimmed', () => {
    render(<Icon icon={AddIcon} marginX={2} />)
    expect(ui('Icon').tagName).toBe('svg')
  })
})

describe('Spinner', () => {
  it('is a status that spins an icon', () => {
    render(<Spinner />)
    const spinner = ui('Spinner')
    expect(spinner).toHaveAttribute('role', 'status')
    expect(spinner).toHaveAttribute('aria-label')
    expect(spinner).toHaveAttribute('data-size', '2')
  })

  it('is decoration, with no role and no name, when `aria-hidden`', () => {
    render(<Spinner aria-hidden />)
    const spinner = ui('Spinner')
    expect(spinner).toHaveAttribute('aria-hidden', 'true')
    expect(spinner).not.toHaveAttribute('role')
    expect(spinner).not.toHaveAttribute('aria-label')
  })

  it('takes a size and a label', () => {
    render(<Spinner aria-label="Saving" size={0} />)
    expect(ui('Spinner')).toHaveAttribute('aria-label', 'Saving')
    expect(ui('Spinner')).toHaveAttribute('data-size', '0')
  })
})

describe('Badge', () => {
  it('is a default badge on a div', () => {
    render(<Badge>New</Badge>)
    const badge = ui('Badge')
    expect(badge.tagName).toBe('DIV')
    expect(badge).toHaveAttribute('data-tone', 'default')
    expect(badge).toHaveTextContent('New')
  })

  it('wraps its label in trimmed text of the size in `fontSize`', () => {
    render(<Badge fontSize={0}>New</Badge>)
    const text = ui('Text')
    expect(text).toHaveAttribute('data-size', '0')
    expect(text).toHaveAttribute('data-trim')
  })

  it.each(['neutral', 'primary', 'suggest', 'positive', 'caution', 'critical'] as const)(
    'takes the tone %s',
    (tone) => {
      render(<Badge tone={tone}>New</Badge>)
      expect(ui('Badge')).toHaveAttribute('data-tone', tone)
    },
  )

  it('renders the element in `as`, with its own props', () => {
    render(
      <Badge as="a" href="/a" marginLeft={2}>
        New
      </Badge>,
    )
    expect(ui('Badge').tagName).toBe('A')
    expect(ui('Badge')).toHaveAttribute('href', '/a')
  })
})

describe('Avatar', () => {
  it('shows initials when it has no image', () => {
    render(<Avatar initials="AB" />)
    const avatar = ui('Avatar')
    expect(avatar).toHaveTextContent('AB')
    expect(avatar.querySelector('img')).toBeNull()
    expect(avatar).toHaveAttribute('data-color', 'gray')
    expect(avatar).toHaveAttribute('data-size', '1')
    expect(avatar).toHaveAttribute('data-status', 'online')
    expect(avatar).toHaveAttribute('data-arrow-position', 'inside')
  })

  it('shows the image instead of the initials', () => {
    render(<Avatar initials="AB" src="/a.png" />)
    expect(ui('Avatar').querySelector('img')).toHaveAttribute('src', '/a.png')
    expect(ui('Avatar')).not.toHaveTextContent('AB')
  })

  it('falls back to the initials when the image fails, and says so', () => {
    const onImageLoadError = vi.fn()
    render(<Avatar initials="AB" onImageLoadError={onImageLoadError} src="/a.png" />)
    fireEvent.error(ui('Avatar').querySelector('img')!)
    expect(ui('Avatar').querySelector('img')).toBeNull()
    expect(ui('Avatar')).toHaveTextContent('AB')
    expect(onImageLoadError).toHaveBeenCalledWith(expect.any(Error))
  })

  it('tries a new image after one failed', () => {
    const {rerender} = render(<Avatar initials="AB" src="/a.png" />)
    fireEvent.error(ui('Avatar').querySelector('img')!)
    rerender(<Avatar initials="AB" src="/b.png" />)
    expect(ui('Avatar').querySelector('img')).toHaveAttribute('src', '/b.png')
  })

  it('names itself with its title', () => {
    render(<Avatar title="Ada" />)
    expect(ui('Avatar')).toHaveAttribute('aria-label', 'Ada')
    expect(ui('Avatar')).toHaveAttribute('title', 'Ada')
  })

  it('maps color, size and status to data attributes', () => {
    render(<Avatar color="purple" size={[0, 2]} status="editing" />)
    const avatar = ui('Avatar')
    expect(avatar).toHaveAttribute('data-color', 'purple')
    expect(avatar).toHaveAttribute('data-size', '0,2')
    expect(avatar).toHaveAttribute('data-status', 'editing')
  })

  it('renders a button when asked, and says which element it is', () => {
    render(<Avatar as="button" initials="AB" />)
    expect(ui('Avatar').tagName).toBe('BUTTON')
    expect(ui('Avatar')).toHaveAttribute('data-as', 'button')
  })

  it('moves its arrow from where it animates from to where it points', async () => {
    vi.useFakeTimers({toFake: ['requestAnimationFrame', 'cancelAnimationFrame']})
    render(<Avatar animateArrowFrom="top" arrowPosition="bottom" />)
    expect(ui('Avatar')).toHaveAttribute('data-arrow-position', 'top')
    await act(async () => {
      await vi.advanceTimersByTimeAsync(32)
    })
    expect(ui('Avatar')).toHaveAttribute('data-arrow-position', 'bottom')
  })
})

describe('AvatarCounter', () => {
  it('shows the count', () => {
    render(<AvatarCounter count={7} size={2} />)
    expect(ui('AvatarCounter')).toHaveTextContent('7')
    expect(ui('AvatarCounter')).toHaveAttribute('data-size', '2')
  })
})

describe('AvatarStack', () => {
  function avatars(count: number) {
    return Array.from({length: count}, (_, index) => (
      <Avatar initials={`A${index}`} key={index} title={`Person ${index}`} />
    ))
  }

  it('shows every avatar that fits', () => {
    render(<AvatarStack maxLength={4}>{avatars(3)}</AvatarStack>)
    expect(document.querySelectorAll('[data-ui="Avatar"]')).toHaveLength(3)
    expect(document.querySelector('[data-ui="AvatarCounter"]')).toBeNull()
  })

  it('counts the first avatars when there are more than fit, and shows the last ones', () => {
    render(<AvatarStack maxLength={3}>{avatars(6)}</AvatarStack>)
    expect(ui('AvatarCounter')).toHaveTextContent('4')
    const shown = [...document.querySelectorAll('[data-ui="Avatar"]')].map((avatar) =>
      avatar.getAttribute('title'),
    )
    expect(shown).toEqual(['Person 4', 'Person 5'])
  })

  it('shows a counter of zero when it has no avatars', () => {
    render(<AvatarStack>{[]}</AvatarStack>)
    expect(ui('AvatarCounter')).toHaveTextContent('0')
  })

  it('gives its avatars its size', () => {
    render(<AvatarStack size={2}>{avatars(2)}</AvatarStack>)
    for (const avatar of document.querySelectorAll('[data-ui="Avatar"]')) {
      expect(avatar).toHaveAttribute('data-size', '2')
    }
  })
})

describe('Skeleton', () => {
  it('renders a block', () => {
    render(<Skeleton animated radius={2} />)
    expect(ui('Skeleton')).toHaveAttribute('data-animated')
    expect(ui('Skeleton')).not.toHaveAttribute('data-hidden')
  })

  it('stays hidden until its delay has passed', () => {
    vi.useFakeTimers()
    render(<Skeleton delay={500} />)
    expect(ui('Skeleton')).toHaveAttribute('data-hidden')
    act(() => {
      vi.advanceTimersByTime(499)
    })
    expect(ui('Skeleton')).toHaveAttribute('data-hidden')
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(ui('Skeleton')).not.toHaveAttribute('data-hidden')
  })

  it.each([
    ['TextSkeleton', TextSkeleton],
    ['LabelSkeleton', LabelSkeleton],
    ['HeadingSkeleton', HeadingSkeleton],
    ['CodeSkeleton', CodeSkeleton],
  ] as const)('%s takes a size of its scale', (name, Component) => {
    render(<Component size={[1, 2]} />)
    expect(ui(name)).toHaveAttribute('data-size', '1,2')
  })

  it('merges className and style', () => {
    render(<TextSkeleton className="mine" style={{width: 120}} />)
    expect(ui('TextSkeleton')).toHaveClass('mine')
    expect(ui('TextSkeleton').style.width).toBe('120px')
  })
})

describe('VisuallyHidden', () => {
  it('renders its content in a span', () => {
    render(<VisuallyHidden aria-live="polite">Saved</VisuallyHidden>)
    expect(ui('VisuallyHidden').tagName).toBe('SPAN')
    expect(ui('VisuallyHidden')).toHaveAttribute('aria-live', 'polite')
    expect(screen.getByText('Saved')).toBeInTheDocument()
  })

  it('renders the element in `as`', () => {
    render(
      <VisuallyHidden as="a" href="#main" visibleOnFocus>
        Skip
      </VisuallyHidden>,
    )
    expect(ui('VisuallyHidden').tagName).toBe('A')
  })
})

describe('Breadcrumbs', () => {
  function items(count: number) {
    return Array.from({length: count}, (_, index) => (
      <a href={`/${index}`} key={index}>
        Item {index}
      </a>
    ))
  }

  it('separates its items with a muted slash', () => {
    render(<Breadcrumbs>{items(3)}</Breadcrumbs>)
    const crumbs = ui('Breadcrumbs')
    expect(crumbs.tagName).toBe('OL')
    expect(crumbs.querySelectorAll('a')).toHaveLength(3)
    const separators = crumbs.querySelectorAll('li[aria-hidden="true"]')
    expect(separators).toHaveLength(2)
    expect(separators[0]).toHaveTextContent('/')
  })

  it('takes a separator', () => {
    render(<Breadcrumbs separator={<span data-testid="sep">&gt;</span>}>{items(2)}</Breadcrumbs>)
    expect(screen.getByTestId('sep')).toBeInTheDocument()
  })

  it('collapses the middle items behind a button that lists them', async () => {
    await import('../Breadcrumbs/CollapsedItems')
    // oxlint-disable-next-line testing-library/no-unnecessary-act -- the collapsed items are a lazy component; React only resumes it inside an awaited act
    await act(async () => {
      render(<Breadcrumbs maxLength={3}>{items(5)}</Breadcrumbs>)
    })

    const shown = [...ui('Breadcrumbs').querySelectorAll('a')].map((link) => link.textContent)
    expect(shown).toEqual(['Item 0', 'Item 4'])

    await userEvent.click(ui('BreadcrumbsExpand'))
    const popup = ui('BreadcrumbsPopup')
    expect([...popup.querySelectorAll('a')].map((link) => link.textContent)).toEqual([
      'Item 1',
      'Item 2',
      'Item 3',
    ])
  })

  it('does not collapse when the items fit', () => {
    render(<Breadcrumbs maxLength={5}>{items(5)}</Breadcrumbs>)
    expect(document.querySelector('[data-ui="BreadcrumbsExpand"]')).toBeNull()
    expect(ui('Breadcrumbs').querySelectorAll('a')).toHaveLength(5)
  })
})
