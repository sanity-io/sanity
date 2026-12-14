import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, test, vi} from 'vitest'

import {
  Avatar,
  AvatarCounter,
  AvatarStack,
  Badge,
  Button,
  IconButton,
  KitRoot,
  PressArea,
} from '../..'
import {buttonStyleKey} from '../Button'
import {buttonDisabled, buttonRest, buttonSelected, badgeTone, textIcon} from '../tones.styles'
import {classesOf} from './testUtils'

const Star = (props: React.SVGProps<SVGSVGElement>) => <svg data-testid="star" {...props} />

describe('Button', () => {
  test('is a button of type button, named by its text', () => {
    render(<Button text="Save" />)
    const button = screen.getByRole('button', {name: 'Save'})
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveAttribute('data-ui', 'Button')
  })

  test('runs onClick, once, and not while disabled', async () => {
    const onClick = vi.fn()
    const {rerender} = render(<Button text="Save" onClick={onClick} />)
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)

    rerender(<Button text="Save" onClick={onClick} disabled />)
    expect(screen.getByRole('button')).toBeDisabled()
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  test('a click handler that returns a promise does not leave the button pending', async () => {
    let finish: () => void = () => {}
    const onClick = () =>
      new Promise<void>((resolve) => {
        finish = resolve
      })
    render(<Button text="Save" onClick={onClick as () => void} />)
    await userEvent.click(screen.getByRole('button'))
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-busy')
    finish()
  })

  test('loading shows a spinner in place of the icon and stops presses', async () => {
    const onClick = vi.fn()
    render(<Button text="Save" icon={Star} loading onClick={onClick} />)
    expect(screen.getByRole('button')).toBeDisabled()
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
    expect(screen.queryByTestId('star')).toBeNull()
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).not.toHaveBeenCalled()
  })

  test('shows icons before and after the text, under both names', () => {
    render(<Button text="Next" icon={Star} iconRight={Star} />)
    expect(screen.getAllByTestId('star')).toHaveLength(2)
    render(<Button text="Back" iconStart={Star} iconEnd={Star} />)
    expect(screen.getAllByTestId('star')).toHaveLength(4)
  })

  test('`as` renders another element, keeping the button props that apply to it', () => {
    render(<Button as="a" href="/docs" text="Docs" target="_blank" />)
    const link = screen.getByRole('link', {name: 'Docs'})
    expect(link).toHaveAttribute('href', '/docs')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).not.toHaveAttribute('type')
  })

  test('forwards its ref to the element', () => {
    let node: HTMLButtonElement | null = null
    render(
      <Button
        ref={(element) => {
          node = element
        }}
        text="Save"
      />,
    )
    expect(node).toBe(screen.getByRole('button'))
  })

  test('mode, level and tone choose the colours of the button', () => {
    const className = (props: React.ComponentProps<typeof Button>) => {
      const {container} = render(<Button {...props} />)
      return container.querySelector('button')?.className
    }
    expect(className({mode: 'ghost'})).toContain(classesOf(buttonRest.ghost_default)[0])
    expect(className({level: 'secondary'})).toBe(className({mode: 'ghost'}))
    expect(className({level: 'tertiary'})).toBe(className({mode: 'bleed'}))
    expect(className({level: 'primary'})).toBe(className({mode: 'default'}))
    expect(className({mode: 'default', tone: 'primary'})).toContain(
      classesOf(buttonRest.solid_primary)[0],
    )
    expect(className({tone: 'neutral'})).toBe(className({tone: 'default'}))
    expect(buttonStyleKey('bleed', 'critical')).toBe('bleed_critical')
  })

  test('selected and disabled take their own colours', () => {
    const {container} = render(
      <>
        <Button text="a" selected tone="positive" />
        <Button text="b" disabled mode="ghost" />
      </>,
    )
    const [selected, disabled] = Array.from(container.querySelectorAll('button'))
    expect(selected?.hasAttribute('data-selected')).toBe(true)
    expect(Array.from(selected?.classList ?? [])).toEqual(
      expect.arrayContaining(classesOf(buttonSelected.solid_positive)),
    )
    expect(Array.from(disabled?.classList ?? [])).toEqual(
      expect.arrayContaining(classesOf(buttonDisabled.ghost_default)),
    )
  })

  test('width fill and a responsive padding change the styles', () => {
    const {container} = render(
      <>
        <Button text="a" />
        <Button text="b" width="fill" />
        <Button text="c" padding={[2, 3]} />
      </>,
    )
    const [plain, fill, padded] = Array.from(container.querySelectorAll('button'))
    expect(fill?.className).not.toBe(plain?.className)
    expect(padded?.querySelector('span')?.getAttribute('style')).toContain('var(--sanity-space-3)')
  })
})

describe('IconButton and PressArea', () => {
  test('IconButton is a button with only an icon, named by its aria-label', async () => {
    const onClick = vi.fn()
    render(<IconButton icon={Star} aria-label="Favourite" onClick={onClick} />)
    const button = screen.getByRole('button', {name: 'Favourite'})
    expect(button).toHaveAttribute('data-ui', 'IconButton')
    await userEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  test('PressArea presses like a button, and renders `as` another element', async () => {
    const onClick = vi.fn()
    render(
      <>
        <PressArea onClick={onClick}>press</PressArea>
        <PressArea as="a" href="/x">
          link
        </PressArea>
      </>,
    )
    await userEvent.click(screen.getByRole('button', {name: 'press'}))
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('link', {name: 'link'})).toHaveAttribute('href', '/x')
  })
})

describe('Badge and Avatar', () => {
  test('Badge has the colours of its tone, `neutral` those of `default`', () => {
    const className = (tone: React.ComponentProps<typeof Badge>['tone']) => {
      const {container} = render(<Badge tone={tone}>x</Badge>)
      return container.querySelector('[data-ui="Badge"]')?.className
    }
    expect(className('critical')).toContain(classesOf(badgeTone.critical)[0])
    expect(className('neutral')).toBe(className('default'))
    expect(className('primary')).not.toBe(className('positive'))
  })

  test('Badge names its tone in `data-tone`, but for `default`, so code and tests can tell them apart', () => {
    const toneOf = (tone: React.ComponentProps<typeof Badge>['tone']) => {
      const {container, unmount} = render(<Badge tone={tone}>x</Badge>)
      const value = container.querySelector('[data-ui="Badge"]')?.getAttribute('data-tone')
      unmount()
      return value
    }
    expect(toneOf('critical')).toBe('critical')
    expect(toneOf('neutral')).toBe('neutral')
    expect(toneOf('default')).toBeNull()
    expect(toneOf(undefined)).toBeNull()
  })

  test('Avatar shows the initials of a person without a picture, and names itself with its title', () => {
    render(<Avatar initials="AB" title="Ada B" color="purple" />)
    const avatar = screen.getByRole('img', {name: 'Ada B'})
    expect(avatar).toHaveAttribute('data-ui', 'Avatar')
    expect(avatar).toHaveTextContent('AB')
  })

  test('AvatarStack shows every avatar that fits, then a counter of the others', () => {
    const avatars = ['a', 'b', 'c', 'd', 'e'].map((id) => <Avatar key={id} initials={id} />)
    const {container, rerender} = render(<AvatarStack maxLength={3}>{avatars}</AvatarStack>)
    const stack = container.querySelector('[data-ui="AvatarStack"]')
    expect(stack?.children).toHaveLength(3)
    expect(stack?.querySelectorAll('[data-ui="Avatar"]')).toHaveLength(2)
    expect(stack?.querySelector('[data-ui="AvatarCounter"]')).toHaveTextContent('3')

    rerender(<AvatarStack maxLength={5}>{avatars}</AvatarStack>)
    const all = container.querySelector('[data-ui="AvatarStack"]')
    expect(all?.children).toHaveLength(5)
    expect(all?.querySelector('[data-ui="AvatarCounter"]')).toBeNull()
  })

  test('an icon is as large as the icon size of the font size and trimmed on every side, as in v4', () => {
    for (const fontSize of [0, 1, 2, 3]) {
      const {unmount} = render(
        <Button fontSize={fontSize} icon={Star} iconRight={Star} text="Go" />,
      )
      for (const icon of screen.getAllByTestId('star')) {
        expect(Array.from(icon.classList)).toEqual(
          expect.arrayContaining(classesOf(textIcon[`s${fontSize}` as keyof typeof textIcon])),
        )
      }
      unmount()
    }
  })

  test('AvatarStack gives its size to every avatar and counter in it, as v4 does', () => {
    const {container} = render(
      <AvatarStack size={0}>
        <Avatar initials="a" />
        <Avatar initials="b" size={3} />
        <AvatarCounter count={7} />
      </AvatarStack>,
    )
    const own = (element: React.ReactElement) => {
      const {container: other, unmount} = render(element)
      const classes = Array.from(other.firstElementChild?.classList ?? [])
      unmount()
      return classes
    }
    const [first, second] = Array.from(container.querySelectorAll('[data-ui="Avatar"]'))
    const counter = container.querySelector('[data-ui="AvatarCounter"]')
    expect(Array.from(first.classList)).toEqual(own(<Avatar initials="a" size={0} />))
    expect(Array.from(second.classList)).toEqual(own(<Avatar initials="b" size={0} />))
    expect(Array.from(counter?.classList ?? [])).toEqual(own(<AvatarCounter count={7} size={0} />))
    expect(Array.from(counter?.classList ?? [])).not.toEqual(own(<AvatarCounter count={7} />))
  })

  test('AvatarStack leaves a counter the caller adds as it is', () => {
    const {container} = render(
      <AvatarStack maxLength={4}>
        <Avatar initials="a" />
        <Avatar initials="b" />
        <AvatarCounter count={7} />
      </AvatarStack>,
    )
    expect(container.querySelector('[data-ui="AvatarStack"]')?.children).toHaveLength(3)
    expect(container.querySelector('[data-ui="AvatarCounter"]')).toHaveTextContent('7')
  })

  test('textOverflow="ellipsis" puts the text alone in an inner box that can be cut', () => {
    const {rerender} = render(<Button text="A long label" textOverflow="ellipsis" />)
    const label = screen.getByText('A long label')
    expect(label.children).toHaveLength(0)
    expect(label.parentElement?.textContent).toBe('A long label')
    expect(label.parentElement).not.toBe(screen.getByRole('button'))

    rerender(<Button text="A long label" />)
    expect(screen.getByText('A long label').parentElement).toBe(
      screen.getByRole('button').firstElementChild,
    )
  })
})

describe('KitRoot', () => {
  test('sets the colour scheme of the page and puts it back', () => {
    const {unmount} = render(<KitRoot scheme="dark">x</KitRoot>)
    expect(document.documentElement.style.colorScheme).toBe('dark')
    unmount()
    expect(document.documentElement.style.colorScheme).toBe('')
  })

  test('leaves the page alone with syncDocument off', () => {
    render(
      <KitRoot scheme="dark" syncDocument={false}>
        x
      </KitRoot>,
    )
    expect(document.documentElement.style.colorScheme).toBe('')
  })
})
