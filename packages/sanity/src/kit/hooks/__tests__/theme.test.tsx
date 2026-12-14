import resolved from '@repo/eval-sanity-theme/resolved.json'
import {renderHook} from '@testing-library/react'
import {describe, expect, test} from 'vitest'

import {getTheme_v2, useRootTheme, useTheme, useTheme_v2} from '..'
import {KitRoot} from '../../primitives'
import {themeValues} from '../theme.values'

const light = resolved.light as Record<string, string>
const px = (path: string): number => Number.parseFloat(light[path] ?? 'NaN')

function inRoot(scheme: 'light' | 'dark') {
  return ({children}: {children: React.ReactNode}) => <KitRoot scheme={scheme}>{children}</KitRoot>
}

describe('the theme scales', () => {
  test('are the numbers of the shared Sanity theme', () => {
    expect(themeValues.space).toEqual(Array.from({length: 10}, (_, i) => px(`space.${i}`)))
    expect(themeValues.radius).toEqual(Array.from({length: 7}, (_, i) => px(`radius.${i}`)))
    expect(themeValues.media).toEqual(Array.from({length: 6}, (_, i) => px(`media.${i}`)))
    expect(themeValues.container).toEqual(Array.from({length: 6}, (_, i) => px(`container.${i}`)))
    expect(themeValues.avatarSizes).toEqual(
      Array.from({length: 4}, (_, i) => px(`size.avatar.${i}`)),
    )
    expect(themeValues.fonts.text.sizes[1]).toEqual({
      fontSize: px('font.text.1.font-size'),
      lineHeight: px('font.text.1.line-height'),
      letterSpacing: px('font.text.1.letter-spacing'),
      ascenderHeight: px('font.text.1.ascender'),
      descenderHeight: px('font.text.1.descender'),
      iconSize: px('font.text.1.icon-size'),
    })
    expect(themeValues.fonts.code.family).toBe(light['font.family.mono'])
    expect(themeValues.fonts.heading.sizes).toHaveLength(6)
  })
})

describe('useTheme', () => {
  test('has what the call sites read of the v4 theme', () => {
    const {sanity} = renderHook(() => useTheme(), {wrapper: inRoot('light')}).result.current
    expect(sanity.space[4]).toBe(20)
    expect(sanity.radius[2]).toBe(3)
    expect(sanity.container[3]).toBe(1280)
    expect(sanity.media).toEqual([360, 600, 900, 1200, 1800, 2400])
    expect(sanity.fonts.code.family).toContain('IBM Plex Mono')
    expect(sanity.fonts.code.sizes[1]?.fontSize).toBe(13)
    expect(sanity.fonts.text.weights.medium).toBe(500)
    expect(sanity.v2?.space).toBe(sanity.space)
    expect(sanity.avatar.sizes[1]?.size).toBe(25)
  })

  test('says whether the studio is dark', () => {
    expect(
      renderHook(() => useTheme(), {wrapper: inRoot('dark')}).result.current.sanity.color.dark,
    ).toBe(true)
    expect(
      renderHook(() => useTheme(), {wrapper: inRoot('light')}).result.current.sanity.color.dark,
    ).toBe(false)
  })

  test('gives the same object for the same scheme, so it can be a dependency', () => {
    const {result, rerender} = renderHook(() => useTheme(), {wrapper: inRoot('light')})
    const first = result.current
    rerender()
    expect(result.current).toBe(first)
  })
})

describe('useTheme_v2', () => {
  test('has the colours as `var()`s of the theme tokens', () => {
    const {color, font, radius, space, avatar} = renderHook(() => useTheme_v2(), {
      wrapper: inRoot('dark'),
    }).result.current
    expect(color._dark).toBe(true)
    expect(color.bg).toBe('var(--sanity-color-surface-default-bg)')
    expect(color.focusRing).toBe('var(--sanity-color-focus-ring)')
    expect(color.muted.bg).toBe('var(--sanity-color-surface-default-muted-bg)')
    expect(color.selectable['default']?.selected.fg).toBe(
      'var(--sanity-color-selectable-default-selected-fg)',
    )
    expect(color.button['default']?.['critical']?.enabled.bg).toBe(
      'var(--sanity-color-solid-critical-enabled-bg)',
    )
    expect(color.button['ghost']?.['neutral']).toBe(color.button['ghost']?.['default'])
    expect(color.input['invalid']?.['readOnly']?.border).toBe(
      'var(--sanity-color-input-invalid-read-only-border)',
    )
    expect(color.syntax['attrName']).toBe('var(--sanity-color-syntax-attr-name)')
    expect(color.badge['neutral']?.bg).toBe(color.badge['default']?.bg)
    expect(font.text.sizes).toHaveLength(5)
    expect(radius[2]).toBe(3)
    expect(space[3]).toBe(12)
    expect(avatar.sizes[1]?.size).toBe(25)
  })

  test('getTheme_v2 returns the v2 theme of useTheme()', () => {
    const {result} = renderHook(() => ({theme: useTheme(), v2: useTheme_v2()}), {
      wrapper: inRoot('light'),
    })
    expect(getTheme_v2(result.current.theme)).toBe(result.current.v2)
  })
})

describe('useRootTheme', () => {
  test('returns the scheme, tone and theme the root was rendered with', () => {
    const wrapper = ({children}: {children: React.ReactNode}) => (
      <KitRoot scheme="dark" tone="primary">
        {children}
      </KitRoot>
    )
    const {result} = renderHook(() => useRootTheme(), {wrapper})
    expect(result.current).toMatchObject({version: 0, scheme: 'dark', tone: 'primary'})
    expect(result.current.theme.color.bg).toBe('var(--sanity-color-surface-primary-bg)')
  })

  test('is the light default tone outside a root', () => {
    const {result} = renderHook(() => useRootTheme())
    expect(result.current).toMatchObject({scheme: 'light', tone: 'default'})
  })
})
