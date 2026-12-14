import {render, screen} from '@testing-library/react'
import {useEffect} from 'react'
import {describe, expect, test} from 'vitest'

import {KitProvider} from '../KitProvider'
import {rem} from '../rem'
import {kitScales} from '../tokens'
import {schemeVars, scheme as schemeClass, tone as toneClass} from '../tones.css'
import {type KitTheme} from '../types'
import {useKitTheme} from '../useKitTheme'

function Probe() {
  const theme = useKitTheme()
  return (
    <output data-testid="probe">{JSON.stringify({scheme: theme.scheme, tone: theme.tone})}</output>
  )
}

function Capture({onTheme}: {onTheme: (theme: KitTheme) => void}) {
  const theme = useKitTheme()
  useEffect(() => {
    onTheme(theme)
  })
  return null
}

describe('KitProvider', () => {
  test('renders a wrapper with the scheme, the tone and the classes that set the variables', () => {
    render(
      <KitProvider scheme="dark" tone="primary">
        <Probe />
      </KitProvider>,
    )

    const root = screen.getByTestId('probe').parentElement!
    expect(root.getAttribute('data-ui')).toBe('KitProvider')
    expect(root.getAttribute('data-scheme')).toBe('dark')
    expect(root.getAttribute('data-tone')).toBe('primary')
    const classes = root.className.split(' ')
    expect(classes).toEqual(expect.arrayContaining(toneClass.primary.split(' ')))
    expect(classes).toEqual(expect.arrayContaining(schemeClass.dark.split(' ')))
    expect(classes).toEqual(expect.arrayContaining(schemeVars.split(' ')))
    expect(classes).not.toEqual(expect.arrayContaining(schemeClass.light.split(' ')))
  })

  test('defaults to the light scheme and the default tone', () => {
    render(
      <KitProvider>
        <Probe />
      </KitProvider>,
    )

    expect(JSON.parse(screen.getByTestId('probe').textContent!)).toEqual({
      scheme: 'light',
      tone: 'default',
    })
    expect(screen.getByTestId('probe').parentElement!.getAttribute('data-scheme')).toBe('light')
  })

  test('a nested provider keeps what it does not set', () => {
    render(
      <KitProvider scheme="dark" tone="critical">
        <KitProvider scheme="light">
          <Probe />
        </KitProvider>
      </KitProvider>,
    )

    expect(JSON.parse(screen.getByTestId('probe').textContent!)).toEqual({
      scheme: 'light',
      tone: 'critical',
    })
  })
})

describe('useKitTheme', () => {
  test('returns the numeric scales of the theme next to the scheme and tone', () => {
    const themes: KitTheme[] = []
    render(
      <KitProvider scheme="dark">
        <Capture onTheme={(theme) => themes.push(theme)} />
      </KitProvider>,
    )

    const [theme] = themes
    expect(theme).toMatchObject({scheme: 'dark', tone: 'default'})
    expect(theme.space).toEqual([0, 4, 8, 12, 20, 32, 52, 84, 136, 220])
    expect(theme.radius).toEqual([0, 1, 3, 6, 9, 12, 21])
    expect(theme.media).toEqual([360, 600, 900, 1200, 1800, 2400])
    expect(theme.container).toEqual([320, 640, 960, 1280, 1600, 1920])
    expect(theme.avatar.sizes).toEqual([19, 25, 33, 49])
    expect(theme.font.text.sizes[1]).toMatchObject({fontSize: 13, lineHeight: 19})
    expect(theme.font.code.sizes).toHaveLength(5)
    expect(theme.font.heading.sizes).toHaveLength(6)
  })

  test('returns the light default theme without a provider', () => {
    const themes: KitTheme[] = []
    render(<Capture onTheme={(theme) => themes.push(theme)} />)

    expect(themes[0]).toMatchObject({scheme: 'light', tone: 'default'})
    expect(themes[0].space).toBe(kitScales.space)
  })

  test('returns the same object for the same scheme and tone', () => {
    const themes: KitTheme[] = []
    render(
      <>
        <KitProvider scheme="dark" tone="caution">
          <Capture onTheme={(theme) => themes.push(theme)} />
        </KitProvider>
        <KitProvider scheme="dark" tone="caution">
          <Capture onTheme={(theme) => themes.push(theme)} />
        </KitProvider>
      </>,
    )

    expect(themes).toHaveLength(2)
    expect(themes[0]).toBe(themes[1])
  })
})

describe('rem', () => {
  test('converts px to rem and keeps 0 a number, like @sanity/ui', () => {
    expect(rem(16)).toBe('1rem')
    expect(rem(20)).toBe('1.25rem')
    expect(rem(0)).toBe(0)
  })
})
