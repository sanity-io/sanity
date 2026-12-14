import {use} from 'react'
import {KitRootContext} from 'sanity/_singletons'

import {primitiveTokens, semanticTokens} from '../primitives/tokens'
import {type CardTone, type ColorScheme} from '../primitives/types'
import {themeValues} from './theme.values'

const color = (name: string): string => semanticTokens[`--sanity-color-${name}`] ?? ''

const CARD_TONES = [
  'default',
  'transparent',
  'primary',
  'suggest',
  'positive',
  'caution',
  'critical',
]
const STATE_TONES = ['default', 'primary', 'positive', 'caution', 'critical', 'suggest']
const BADGE_TONES = ['default', 'primary', 'suggest', 'positive', 'caution', 'critical']
const STATES = ['enabled', 'hovered', 'pressed', 'selected', 'disabled'] as const
const BUTTON_MODES = {default: 'solid', ghost: 'ghost', bleed: 'bleed'} as const
const INPUT_STATES = {
  enabled: 'enabled',
  hovered: 'hovered',
  readOnly: 'read-only',
  disabled: 'disabled',
} as const
const AVATAR_HUES = [
  'gray',
  'blue',
  'purple',
  'magenta',
  'red',
  'orange',
  'yellow',
  'green',
  'cyan',
]
const SYNTAX = [
  'atrule',
  'attr-name',
  'attr-value',
  'attribute',
  'boolean',
  'builtin',
  'cdata',
  'char',
  'class',
  'class-name',
  'comment',
  'constant',
  'deleted',
  'doctype',
  'entity',
  'function',
  'hexcode',
  'id',
  'important',
  'inserted',
  'keyword',
  'number',
  'operator',
  'prolog',
  'property',
  'pseudo-class',
  'pseudo-element',
  'punctuation',
  'regex',
  'selector',
  'string',
  'symbol',
  'tag',
  'unit',
]

const camel = (name: string): string => name.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())

export interface KitThemeState {
  bg: string
  fg: string
  border: string
  icon: string
  muted: {bg: string; fg: string}
  link: {fg: string}
  code: {bg: string; fg: string}
  accent: {fg: string}
  skeleton: {from: string; to: string}
  kbd: {bg: string; fg: string; border: string}
  badge: Record<string, {bg: string; fg: string; dot: string; icon: string}>
  avatar: Record<string, {bg: string; fg: string}>
}

type StateMap<T> = Record<(typeof STATES)[number], T>

export interface KitThemeColor extends KitThemeState {
  _dark: boolean
  backdrop: string
  focusRing: string
  shadow: {outline: string; umbra: string; penumbra: string; ambient: string}
  /** `button[mode][tone][state]`, with `mode` one of `default`, `ghost` and `bleed` */
  button: Record<string, Record<string, StateMap<KitThemeState>>>
  /** `selectable[tone][state]` */
  selectable: Record<string, StateMap<KitThemeState>>
  /** `input[mode][state]`, with `mode` `default` or `invalid` */
  input: Record<
    string,
    Record<
      string,
      {bg: string; fg: string; border: string; placeholder: string; muted: {bg: string}}
    >
  >
  syntax: Record<string, string>
}

function surfaceState(tone: string): KitThemeState {
  const badge = Object.fromEntries(
    [...BADGE_TONES, 'neutral'].map((name) => {
      const key = name === 'neutral' ? 'default' : name
      return [
        name,
        {
          bg: color(`badge-${key}-bg`),
          fg: color(`badge-${key}-fg`),
          dot: color(`badge-${key}-dot`),
          icon: color(`badge-${key}-icon`),
        },
      ]
    }),
  )
  const avatar = Object.fromEntries(
    AVATAR_HUES.map((hue) => [
      hue,
      {
        bg: `light-dark(${primitiveTokens[`--sanity-palette-${hue}-200`]}, ${primitiveTokens[`--sanity-palette-${hue}-800`]})`,
        fg: `light-dark(${primitiveTokens[`--sanity-palette-${hue}-800`]}, ${primitiveTokens[`--sanity-palette-${hue}-200`]})`,
      },
    ]),
  )
  return {
    bg: color(`surface-${tone}-bg`),
    fg: color(`surface-${tone}-fg`),
    border: color(`surface-${tone}-border`),
    icon: color(`surface-${tone}-icon`),
    muted: {bg: color(`surface-${tone}-muted-bg`), fg: color(`surface-${tone}-muted-fg`)},
    link: {fg: color(`surface-${tone}-link`)},
    code: {bg: color(`surface-${tone}-code-bg`), fg: color(`surface-${tone}-code-fg`)},
    accent: {fg: color(`surface-${tone}-accent-fg`)},
    skeleton: {
      from: color(`surface-${tone}-skeleton-from`),
      to: color(`surface-${tone}-skeleton-to`),
    },
    kbd: {
      bg: color(`surface-${tone}-kbd-bg`),
      fg: color(`surface-${tone}-kbd-fg`),
      border: color(`surface-${tone}-kbd-border`),
    },
    badge,
    avatar,
  }
}

function buildColor(tone: string, dark: boolean): KitThemeColor {
  const base = surfaceState(tone)
  const withParts = (group: string, toneName: string, state: string): KitThemeState => {
    const token = (part: string) => color(`${group}-${toneName}-${state}-${part}`)
    return {
      ...base,
      bg: token('bg'),
      fg: token('fg'),
      border: token('border'),
      icon: token('icon'),
      muted: {bg: base.muted.bg, fg: token('muted-fg')},
    }
  }
  const states = (group: string, toneName: string): StateMap<KitThemeState> =>
    Object.fromEntries(
      STATES.map((state) => [state, withParts(group, toneName, state)]),
    ) as StateMap<KitThemeState>

  const withNeutral = <T>(entries: Record<string, T>): Record<string, T> => ({
    ...entries,
    neutral: entries['default'] as T,
  })

  return {
    ...base,
    _dark: dark,
    backdrop: color(`surface-${tone}-backdrop`),
    focusRing: color('focus-ring'),
    shadow: {
      outline: color('shadow-outline'),
      umbra: color('shadow-umbra'),
      penumbra: color('shadow-penumbra'),
      ambient: color('shadow-ambient'),
    },
    button: Object.fromEntries(
      Object.entries(BUTTON_MODES).map(([mode, group]) => [
        mode,
        withNeutral(Object.fromEntries(STATE_TONES.map((t) => [t, states(group, t)]))),
      ]),
    ),
    selectable: withNeutral(
      Object.fromEntries(STATE_TONES.map((t) => [t, states('selectable', t)])),
    ),
    input: Object.fromEntries(
      ['default', 'invalid'].map((mode) => [
        mode,
        Object.fromEntries(
          Object.entries(INPUT_STATES).map(([state, token]) => [
            state,
            {
              bg: color(`input-${mode}-${token}-bg`),
              fg: color(`input-${mode}-${token}-fg`),
              border: color(`input-${mode}-${token}-border`),
              placeholder: color(`input-${mode}-${token}-placeholder`),
              muted: {bg: color(`input-${mode}-${token}-muted-bg`)},
            },
          ]),
        ),
      ]),
    ),
    syntax: Object.fromEntries(SYNTAX.map((name) => [camel(name), color(`syntax-${name}`)])),
  }
}

const colorCache = new Map<string, KitThemeColor>()

function resolveColor(tone: string, dark: boolean): KitThemeColor {
  const key = `${tone}:${dark}`
  let value = colorCache.get(key)
  if (!value) {
    value = buildColor(tone, dark)
    colorCache.set(key, value)
  }
  return value
}

const {fonts, space, radius, media, container, avatarSizes} = themeValues

const avatar = {
  sizes: avatarSizes.map((size) => ({size, distance: -Math.round(size / 4)})),
}

const focusRing = {width: themeValues.focusRingWidth, offset: themeValues.focusRingOffset}

/** What `useTheme_v2()` returns: the scales as numbers (px) and the colours as `var()`s of the theme. */
export interface KitThemeV2 {
  _resolved: true
  _version: 2
  avatar: typeof avatar
  button: {border: {width: number}; focusRing: typeof focusRing; textWeight: 'medium'}
  card: {border: {width: number}; focusRing: typeof focusRing; shadow: {outline: number}}
  color: KitThemeColor
  container: readonly number[]
  font: typeof fonts
  input: {
    border: {width: number}
    checkbox: {size: number; focusRing: typeof focusRing}
    radio: {size: number; markSize: number; focusRing: typeof focusRing}
    select: {focusRing: typeof focusRing}
    switch: {
      width: number
      height: number
      padding: number
      transitionDurationMs: number
      transitionTimingFunction: string
      focusRing: typeof focusRing
    }
    text: {focusRing: typeof focusRing}
  }
  layer: Record<'dialog' | 'popover' | 'tooltip', {zOffset: number}>
  media: readonly number[]
  radius: readonly number[]
  shadow: readonly (string | null)[]
  space: readonly number[]
}

function buildThemeV2(tone: string, dark: boolean): KitThemeV2 {
  return {
    _resolved: true,
    _version: 2,
    avatar,
    button: {
      border: {width: themeValues.borderWidth},
      focusRing,
      textWeight: 'medium',
    },
    card: {border: {width: themeValues.borderWidth}, focusRing, shadow: {outline: 1}},
    color: resolveColor(tone, dark),
    container,
    font: fonts,
    input: {
      border: {width: themeValues.borderWidth},
      checkbox: {size: themeValues.checkbox, focusRing},
      radio: {size: themeValues.radio, markSize: themeValues.radioMark, focusRing},
      select: {focusRing},
      switch: {
        ...themeValues.switch,
        transitionDurationMs: 150,
        transitionTimingFunction: themeValues.switchEasing,
        focusRing,
      },
      text: {focusRing},
    },
    layer: {
      dialog: {zOffset: themeValues.layer.dialog},
      popover: {zOffset: themeValues.layer.popover},
      tooltip: {zOffset: themeValues.layer.tooltip},
    },
    media,
    radius,
    shadow: [
      null,
      ...[1, 2, 3, 4, 5].map((i) => semanticTokens[`--sanity-elevation-${i}`] ?? null),
    ],
    space,
  }
}

/**
 * What `useTheme()` returns, in the shape `@sanity/ui` v4's theme has under `sanity`.
 * @internal
 */
export interface KitTheme {
  sanity: Omit<KitThemeV2, 'color' | 'font' | 'shadow' | '_resolved' | '_version'> & {
    _version: 0
    color: KitThemeColor & {dark: boolean}
    fonts: typeof fonts
    focusRing: typeof focusRing
    shadows: readonly (string | null)[]
    v2: KitThemeV2
  }
}

const themeCache = new Map<string, {v2: KitThemeV2; theme: KitTheme}>()

function resolveTheme(tone: string, dark: boolean) {
  const key = `${tone}:${dark}`
  let value = themeCache.get(key)
  if (!value) {
    const v2 = buildThemeV2(tone, dark)
    const {font, shadow, _resolved, _version, ...sharedValues} = v2
    value = {
      v2,
      theme: {
        sanity: {
          ...sharedValues,
          _version: 0,
          color: {...v2.color, dark},
          fonts: font,
          focusRing,
          shadows: shadow,
          v2,
        },
      },
    }
    themeCache.set(key, value)
  }
  return value
}

function useThemeState(): {tone: string; dark: boolean} {
  const {scheme, tone} = use(KitRootContext)
  return {
    tone: tone === 'inherit' || tone === 'neutral' ? 'default' : tone,
    dark: scheme === 'dark',
  }
}

/**
 * The theme of the studio root, in the shape of `@sanity/ui` v4's `useTheme()`.
 * @internal
 */
export function useTheme(): KitTheme {
  const {tone, dark} = useThemeState()
  return resolveTheme(tone, dark).theme
}

/**
 * The theme of the studio root, in the shape of `@sanity/ui` v4's `useTheme_v2()`.
 * @internal
 */
export function useTheme_v2(): KitThemeV2 {
  const {tone, dark} = useThemeState()
  return resolveTheme(tone, dark).v2
}

/** `@sanity/ui` v4's `getTheme_v2()`: the v2 theme of what `useTheme()` returned. */
export function getTheme_v2(theme: KitTheme): KitThemeV2 {
  return theme.sanity.v2
}

/**
 * What `useRootTheme()` returns: the scheme and tone the studio root was rendered with, and its
 * theme.
 */
export interface KitRootTheme {
  version: 0
  scheme: ColorScheme
  tone: CardTone
  theme: KitTheme['sanity']
}

export function useRootTheme(): KitRootTheme {
  const {scheme, tone, version} = use(KitRootContext)
  const {theme} = resolveTheme(
    tone === 'inherit' || tone === 'neutral' ? 'default' : tone,
    scheme === 'dark',
  )
  return {version, scheme, tone, theme: theme.sanity}
}
