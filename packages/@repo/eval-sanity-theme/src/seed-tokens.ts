/**
 * Builds `tokens/*.tokens.json` from the committed seeds. It ran once to create the token files; after
 * that the token files are the source of truth and are edited by hand. Rerunning it overwrites them.
 *
 * - Every v4 value that is exactly a `@sanity/color` swatch becomes a reference to `palette.*`.
 * - v4's primary blue becomes the accent ramp: a blue swatch, or a blend within reach of one, becomes the
 *   same step of `palette.accent`. Syntax highlighting keeps its blue: it is categorical, not brand.
 * - Other values (v4's blends) stay literal, so the resolved theme matches v4 exactly.
 * - Where a primary-tone text colour then misses WCAG AA, `brand.neutral.text` replaces it (see README).
 *
 * Usage: `pnpm seed-tokens`
 */
import {execFileSync} from 'node:child_process'
import {readFileSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'

import {
  composite,
  contrastRatio,
  formatHex,
  oklabDistance,
  oklchToHex,
  parseColor,
  toOklch,
} from './color.ts'
import {accentPairs} from './contrast.ts'
import {EXT, PACKAGE_DIR, resolveTheme, TOKEN_FILES, TOKENS_DIR, type OklchRamp} from './tokens.ts'

const log = (line: string) => process.stdout.write(`${line}\n`)

type Json = Record<string, any>
type Scheme = 'light' | 'dark'

const seed = (name: string): Json =>
  JSON.parse(readFileSync(join(PACKAGE_DIR, 'seed', name), 'utf8'))
const v4 = seed('v4-studio-theme.json')
const sanityColor = seed('sanity-color.json')

const ACCENT = '#FF4100'
const SITE_NEUTRALS = {
  'text': '#0B0B0B',
  'muted': '#4A4A4A',
  'border': '#D6D6D6',
  'surface-dim': '#EDEDED',
}
const SURFACE_TONES = [
  'default',
  'transparent',
  'primary',
  'suggest',
  'positive',
  'caution',
  'critical',
]
const TONES = ['default', 'primary', 'suggest', 'positive', 'caution', 'critical']
const STATES = ['enabled', 'hovered', 'pressed', 'selected', 'disabled']
const FAMILIES = ['solid', 'ghost', 'bleed', 'selectable']
const INPUT_STATES = ['enabled', 'hovered', 'readOnly', 'disabled']
/** Tones where v4's blue is the brand colour, so it becomes the accent. The others keep their hue, but links are accent on every tone. */
const ACCENT_TONES = new Set(['default', 'transparent', 'primary'])
/** Blends whose nearest swatch is blue, reported so the snap can be reviewed. */
const snapped: {from: string; to: string; distance: number}[] = []
// v4 blends of its blue with gray (muted icons and text, dark tints in primary contexts) are bluer than
// v4's gray at the same lightness but nearest to a gray or purple swatch. They move onto the accent
// hue, keeping their OKLCH lightness.
const [, BLUE_CHROMA, BLUE_HUE] = toOklch(sanityColor.hues.blue['500'])
const BLUE_BLEND_HUE_RANGE = 20
const BLUE_BLEND_EXTRA_CHROMA = 0.015
const GRAY_LC = Object.values(sanityColor.hues.gray as Record<string, string>)
  .map((hex) => toOklch(hex))
  .toSorted((a, b) => a[0] - b[0])

function grayChromaAt(lightness: number): number {
  const upper = GRAY_LC.findIndex(([l]) => l >= lightness)
  if (upper <= 0) return GRAY_LC[upper === 0 ? 0 : GRAY_LC.length - 1][1]
  const [l0, c0] = GRAY_LC[upper - 1]
  const [l1, c1] = GRAY_LC[upper]
  return c0 + ((c1 - c0) * (lightness - l0)) / (l1 - l0)
}

const rehuedLog: {from: string; to: string}[] = []
const fixups: string[] = []

const ACCENT_RAMP: OklchRamp = {
  seed: '{brand.accent.base}',
  seedStep: '500',
  lightness: {
    '50': 0.98,
    '100': 0.955,
    '200': 0.925,
    '300': 0.84,
    '400': 0.75,
    '500': 0,
    '600': 0.56,
    '700': 0.46,
    '800': 0.33,
    '900': 0.27,
    '950': 0.21,
  },
  chroma: {
    '50': 0.08,
    '100': 0.16,
    '200': 0.24,
    '300': 0.55,
    '400': 0.8,
    '500': 1,
    '600': 0.9,
    '700': 0.72,
    '800': 0.45,
    '900': 0.32,
    '950': 0.22,
  },
}

const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
const px = (value: number) => ({value, unit: 'px'})

function dtcgColor(input: string) {
  const [r, g, b, a] = parseColor(input)
  return {
    colorSpace: 'srgb',
    components: [r, g, b].map((c) => Number(c.toFixed(4))),
    ...(a < 1 ? {alpha: Number(a.toFixed(4))} : {}),
    hex: formatHex([r, g, b, 1]),
  }
}

// -- Palette lookup ---------------------------------------------------------------------------------

const paletteByHex = new Map<string, string>()
const paletteEntries: {path: string; hex: string; hue: string; step: string}[] = []
for (const [hue, steps] of Object.entries(
  sanityColor.hues as Record<string, Record<string, string>>,
)) {
  for (const [step, hex] of Object.entries(steps)) {
    const normal = formatHex(parseColor(hex))
    paletteByHex.set(normal, `palette.${hue}.${step}`)
    paletteEntries.push({path: `palette.${hue}.${step}`, hex: normal, hue, step})
  }
}
paletteByHex.set(formatHex(parseColor(sanityColor.black)), 'palette.black')
paletteByHex.set(formatHex(parseColor(sanityColor.white)), 'palette.white')

/** The resolved hex of the accent ramp, for the AA fixups below. Mirrors the ramp in tokens.ts. */
let accentHex: Record<string, string> = {}

interface ColorRef {
  value: string | ReturnType<typeof dtcgColor>
  alpha?: number
  /** Resolved colour, for contrast checks. */
  resolved: string
}

function mapColor(input: string, accent: boolean): ColorRef {
  const [r, g, b, a] = parseColor(input)
  const rgb = formatHex([r, g, b, 1])
  const resolved = formatHex([r, g, b, a])
  let path = paletteByHex.get(rgb)
  if (accent && !path?.startsWith('palette.blue.')) {
    const nearest = paletteEntries
      .map((entry) => ({...entry, distance: oklabDistance(entry.hex, rgb)}))
      .toSorted((x, y) => x.distance - y.distance)[0]
    if (nearest.hue === 'blue') {
      path = nearest.path
      snapped.push({from: resolved, to: path, distance: nearest.distance})
    }
  }
  if (accent && path?.startsWith('palette.blue.')) {
    const step = path.slice('palette.blue.'.length)
    const [ar, ag, ab] = parseColor(accentHex[step])
    return {
      value: `{palette.accent.${step}}`,
      alpha: a < 1 ? a : undefined,
      resolved: formatHex([ar, ag, ab, a]),
    }
  }
  if (path) return {value: `{${path}}`, alpha: a < 1 ? a : undefined, resolved}
  const [l, c, h] = toOklch(rgb)
  if (
    accent &&
    Math.abs(h - BLUE_HUE) < BLUE_BLEND_HUE_RANGE &&
    c > grayChromaAt(l) + BLUE_BLEND_EXTRA_CHROMA
  ) {
    const [, accentC, accentH] = toOklch(accentHex['500'])
    const rehued = oklchToHex(l, c * (accentC / BLUE_CHROMA), accentH)
    const [rr, rg, rb] = parseColor(rehued)
    rehuedLog.push({from: resolved, to: rehued})
    return {value: dtcgColor(formatHex([rr, rg, rb, a])), resolved: formatHex([rr, rg, rb, a])}
  }
  return {value: dtcgColor(input), resolved}
}

function round(n: number | undefined) {
  return n === undefined ? undefined : Number(n.toFixed(4))
}

function colorToken(light: ColorRef, dark: ColorRef, description?: string): Json {
  const ext: Json = {}
  const sameValue = JSON.stringify(light.value) === JSON.stringify(dark.value)
  if (!sameValue) ext.modes = {dark: dark.value}
  if (light.alpha !== undefined) ext.alpha = round(light.alpha)
  if (dark.alpha !== light.alpha) ext.darkAlpha = round(dark.alpha ?? 1)
  return {
    $value: light.value,
    ...(description ? {$description: description} : {}),
    ...(Object.keys(ext).length ? {$extensions: {[EXT]: ext}} : {}),
  }
}

function v4Pair(get: (tone: Json) => string, scheme: Record<Scheme, Json>, accent: boolean) {
  return {light: mapColor(get(scheme.light), accent), dark: mapColor(get(scheme.dark), accent)}
}

// -- Primitives -------------------------------------------------------------------------------------

function buildPrimitives(): Json {
  const palette: Json = {$type: 'color'}
  for (const [hue, steps] of Object.entries(
    sanityColor.hues as Record<string, Record<string, string>>,
  )) {
    palette[hue] = Object.fromEntries(
      Object.entries(steps).map(([step, hex]) => [step, {$value: dtcgColor(hex)}]),
    )
  }
  palette.black = {$value: dtcgColor(sanityColor.black)}
  palette.white = {$value: dtcgColor(sanityColor.white)}
  palette.accent = {
    $description:
      'OKLCH ramp around brand.accent.base: generate expands it into palette.accent.50 … 950. Step 500 is the accent itself.',
    $extensions: {[EXT]: {oklchRamp: ACCENT_RAMP}},
  }

  const text = v4.fonts.text
  const code = v4.fonts.code
  const font: Json = {
    family: {
      $type: 'fontFamily',
      sans: {
        $value: ['Inter Variable', ...splitFamily(text.family)],
        $description: 'Inter, self-hosted from @fontsource-variable/inter, then v4’s stack',
      },
      mono: {
        $value: ['IBM Plex Mono', ...splitFamily(code.family)],
        $description: 'IBM Plex Mono, self-hosted from @fontsource/ibm-plex-mono, then v4’s stack',
      },
    },
  }
  for (const role of ['text', 'heading', 'label', 'code']) {
    const source = v4.fonts[role]
    font[role] = {
      weight: {
        $type: 'fontWeight',
        ...Object.fromEntries(Object.entries(source.weights).map(([k, v]) => [k, {$value: v}])),
      },
      ...Object.fromEntries(
        source.sizes.map((size: Json, index: number) => [
          String(index),
          {
            '$type': 'dimension',
            'font-size': {$value: px(size.fontSize)},
            'line-height': {$value: px(size.lineHeight)},
            'letter-spacing': {$value: px(size.letterSpacing ?? 0)},
            'ascender': {$value: px(size.ascenderHeight)},
            'descender': {$value: px(size.descenderHeight)},
            'icon-size': {$value: px(size.iconSize)},
          },
        ]),
      ),
    }
  }

  const scale = (values: number[]) =>
    Object.fromEntries(values.map((value, index) => [String(index), {$value: px(value)}]))

  return {
    $description:
      'Primitives. Values come from the resolved v4 studio theme (seed/v4-studio-theme.json) and @sanity/color; structure follows @sanity-labs/design-tokens.',
    brand: {
      $type: 'color',
      accent: {
        base: {
          $value: dtcgColor(ACCENT),
          $description:
            'PROVISIONAL brand accent. The only place the accent is set: edit it here, then run `pnpm generate`. Never used as a text colour (see README).',
        },
      },
      neutral: Object.fromEntries(
        Object.entries(SITE_NEUTRALS).map(([key, hex]) => [
          key,
          {$value: dtcgColor(hex), $description: 'Site neutral, used only where v4 has no value'},
        ]),
      ),
    },
    palette,
    space: {$type: 'dimension', ...scale(v4.space)},
    radius: {$type: 'dimension', ...scale(v4.radius)},
    media: {$type: 'dimension', ...scale(v4.media)},
    container: {$type: 'dimension', ...scale(v4.container)},
    font,
    size: {
      '$type': 'dimension',
      'border-width': {$value: px(v4.card.border.width)},
      'avatar': scale(v4.avatar.sizes.map((s: Json) => s.size)),
      'checkbox': {$value: px(v4.input.checkbox.size)},
      'radio': {$value: px(v4.input.radio.size)},
      'radio-mark': {$value: px(v4.input.radio.markSize)},
      'switch': {
        width: {$value: px(v4.input.switch.width)},
        height: {$value: px(v4.input.switch.height)},
        padding: {$value: px(v4.input.switch.padding)},
      },
    },
    motion: {
      duration: {
        $type: 'duration',
        fast: {$value: {value: 100, unit: 'ms'}, $description: 'v4 button colour transitions'},
        base: {
          $value: {value: v4.input.switch.transitionDurationMs, unit: 'ms'},
          $description: 'v4 switch',
        },
        slow: {$value: {value: 200, unit: 'ms'}, $description: 'v5 fade-in (v4 has no value)'},
      },
      easing: {
        $type: 'cubicBezier',
        default: {$value: [0.25, 0.1, 0.25, 1], $description: 'CSS `ease`, v4 button transitions'},
        out: {$value: [0, 0, 0.58, 1], $description: 'CSS `ease-out`, v4 switch'},
        spring: {
          $value: [0.34, 1.2, 0.64, 1],
          $description: 'v5 --sui-timing-curve (v4 has no value)',
        },
      },
    },
    layer: {
      $type: 'number',
      ...Object.fromEntries(
        Object.entries(v4.layer).map(([k, v]: [string, any]) => [k, {$value: v.zOffset}]),
      ),
    },
  }
}

function splitFamily(family: string): string[] {
  return family.split(',').map((f) => f.trim().replace(/^"|"$/g, ''))
}

// -- Semantic ---------------------------------------------------------------------------------------

interface Pending {
  light: ColorRef
  dark: ColorRef
  description?: string
}

function buildSemantic() {
  const light = v4.color.light
  const dark = v4.color.dark
  const pending = new Map<string, Pending>()
  const set = (path: string, value: Pending) => pending.set(path, value)

  const surfaceKeys = [
    'bg',
    'fg',
    'border',
    'icon',
    'mutedBg',
    'mutedFg',
    'link',
    'codeBg',
    'codeFg',
    'accentFg',
    'backdrop',
    'skeletonFrom',
    'skeletonTo',
    'kbdBg',
    'kbdFg',
    'kbdBorder',
  ]
  for (const tone of SURFACE_TONES) {
    for (const key of surfaceKeys) {
      set(
        `surface.${tone}.${kebab(key)}`,
        v4Pair((t) => t[tone][key], {light, dark}, ACCENT_TONES.has(tone) || key === 'link'),
      )
    }
  }
  for (const key of ['outline', 'umbra', 'penumbra', 'ambient']) {
    set(
      `shadow.${key}`,
      v4Pair((t) => t.default.shadow[key], {light, dark}, false),
    )
  }
  for (const family of FAMILIES) {
    for (const tone of TONES) {
      for (const state of STATES) {
        for (const key of ['bg', 'fg', 'border', 'icon', 'mutedFg']) {
          set(
            `${family}.${tone}.${state}.${kebab(key)}`,
            v4Pair(
              (t) => t.default[family][tone][state][key],
              {light, dark},
              ACCENT_TONES.has(tone),
            ),
          )
        }
      }
    }
  }
  for (const tone of TONES) {
    for (const key of ['bg', 'fg', 'dot', 'icon']) {
      set(
        `badge.${tone}.${key}`,
        v4Pair((t) => t.default.badge[tone][key], {light, dark}, ACCENT_TONES.has(tone)),
      )
    }
  }
  for (const mode of ['default', 'invalid']) {
    for (const state of INPUT_STATES) {
      for (const key of ['bg', 'fg', 'border', 'placeholder', 'mutedBg']) {
        set(
          `input.${mode}.${kebab(state)}.${kebab(key)}`,
          v4Pair((t) => t.default.input[mode][state][key], {light, dark}, true),
        )
      }
    }
  }
  for (const key of Object.keys(light.default.syntax)) {
    set(
      `syntax.${kebab(key)}`,
      v4Pair((t) => t.default.syntax[key], {light, dark}, false),
    )
  }

  const accent500 = (alpha?: number): ColorRef => ({
    value: '{palette.accent.500}',
    alpha,
    resolved: accentHex['500'],
  })
  set('focus-ring', {
    light: accent500(),
    dark: accent500(),
    description:
      'The brand accent as a non-text indicator: 3:1 or better against the default surface in both schemes',
  })

  applyAaFixups(pending, light.default.bg, dark.default.bg)

  // Fold the flat paths into a tree.
  const color: Json = {$type: 'color'}
  for (const [path, value] of pending) {
    const parts = path.split('.')
    let node = color
    for (const part of parts.slice(0, -1)) node = node[part] ??= {}
    node[parts.at(-1)!] = colorToken(value.light, value.dark, value.description)
  }

  const outline = v4.card.shadow.outline
  const elevation: Json = {$type: 'shadow'}
  v4.shadows.forEach((level: Json | null, index: number) => {
    if (!level) return
    const layer = (offsets: number[], color: string) => ({
      color,
      offsetX: px(offsets[0]),
      offsetY: px(offsets[1]),
      blur: px(offsets[2]),
      spread: px(offsets[3]),
    })
    elevation[String(index)] = {
      $value: [
        layer([0, 0, 0, outline], '{color.shadow.outline}'),
        layer(level.umbra, '{color.shadow.umbra}'),
        layer(level.penumbra, '{color.shadow.penumbra}'),
        layer(level.ambient, '{color.shadow.ambient}'),
      ],
    }
  })

  return {
    '$description':
      'Semantic tokens: every one has a light and a dark value ($extensions.com.sanity.eval-theme.modes.dark when they differ). Values follow the resolved v4 studio theme; v4’s primary blue is the accent ramp.',
    color,
    'focus-ring': {
      $type: 'dimension',
      width: {$value: px(v4.card.focusRing.width), $description: 'v4 cards, buttons and inputs'},
      offset: {
        $value: px(v4.card.focusRing.offset),
        $description: 'Negative: v4 draws the ring inset',
      },
    },
    elevation,
  }
}

/**
 * Primary-tone text, icons and muted text must reach 4.5:1 (icons 3:1) on their background in both
 * schemes, disabled states excepted (the pairs in contrast.ts, which the AA test checks). White on the
 * accent is 3.5:1, so solid primary buttons follow v4's dark scheme in both schemes: the accent at
 * rest, a lighter step on hover, press and selection, with `brand.neutral.text` on top. Any other pair
 * that misses takes the first passing candidate.
 */
function applyAaFixups(pending: Map<string, Pending>, lightBase: string, darkBase: string) {
  const neutral: ColorRef = {
    value: '{brand.neutral.text}',
    resolved: formatHex(parseColor(SITE_NEUTRALS.text)),
  }
  const accentStep = (step: string): ColorRef => ({
    value: `{palette.accent.${step}}`,
    resolved: accentHex[step],
  })
  for (const scheme of ['light', 'dark'] as const) {
    for (const state of ['enabled', 'hovered', 'pressed', 'selected']) {
      const step = state === 'enabled' ? '500' : '400'
      for (const key of ['bg', 'border']) {
        const entry = pending.get(`solid.primary.${state}.${key}`)!
        entry[scheme] = accentStep(step)
      }
      for (const key of ['fg', 'icon', 'muted-fg']) {
        pending.get(`solid.primary.${state}.${key}`)![scheme] = neutral
      }
    }
  }
  const white: ColorRef = {value: '{palette.white}', resolved: '#ffffff'}
  for (const pair of accentPairs()) {
    const fgPath = pair.fg.slice('color.'.length)
    const bgPath = pair.bg.slice('color.'.length)
    for (const scheme of ['light', 'dark'] as const) {
      const base = scheme === 'light' ? lightBase : darkBase
      const bg = composite(pending.get(bgPath)![scheme].resolved, base)
      const entry = pending.get(fgPath)!
      if (contrastRatio(entry[scheme].resolved, bg) >= pair.min) continue
      // Prefer the sibling text colour, then a further accent step, then the site neutral or white.
      const siblingFg = fgPath.replace(/\.(muted-fg|icon|code-fg|link)$/, '.fg')
      const candidates = [
        ...(siblingFg === fgPath ? [] : [pending.get(siblingFg)![scheme]]),
        ...(scheme === 'light' ? ['700', '800', '900'] : ['300', '200', '100']).map(accentStep),
        scheme === 'light' ? neutral : white,
      ]
      const fix = candidates.find((c) => contrastRatio(c.resolved, bg) >= pair.min)
      if (!fix) throw new Error(`No AA candidate for ${fgPath} on ${bgPath} (${scheme})`)
      entry[scheme] = fix
      fixups.push(
        `${fgPath} (${scheme}) -> ${typeof fix.value === 'string' ? fix.value : fix.resolved}`,
      )
    }
  }
}

// -- Component --------------------------------------------------------------------------------------

function buildComponent(): Json {
  return {
    '$description':
      'Component tokens, only where v4 studio has a bespoke value. Each cites where the value comes from.',
    '$type': 'dimension',
    'navbar': {
      height: {
        $value: px(49),
        $description:
          'StudioNavbar: padding 3 around 25px buttons (WorkspaceMenuButton notes 49px)',
      },
      padding: {$value: '{space.3}', $description: 'StudioNavbar RootCard padding={3}'},
      gap: {$value: '{space.2}', $description: 'StudioNavbar gap'},
    },
    'pane-header': {
      'height': {$value: px(51), $description: 'PaneHeader: transform-origin calc(51px / 2)'},
      'padding': {$value: '{space.3}', $description: 'PaneHeader padding={3}'},
      'title-padding': {$value: '{space.2}', $description: 'PaneHeader title padding={2}'},
    },
    'field': {
      'gap': {$value: '{space.6}', $description: 'ObjectInput gap={6} between fields'},
      'header-gap': {$value: '{space.2}', $description: 'FormField header gap={2}'},
      'columns-gap': {$value: '{space.4}', $description: 'ObjectInput columns gap={4}'},
    },
    'button': {
      'font-weight': {
        $type: 'fontWeight',
        $value: '{font.text.weight.medium}',
        $description: 'v4 theme.v2.button.textWeight',
      },
    },
  }
}

// -- Run --------------------------------------------------------------------------------------------

const primitives = buildPrimitives()
// The ramp depends only on the accent: resolve the primitives alone to get its steps.
const primitiveTheme = resolveTheme({primitive: primitives, semantic: {}, component: {}})
accentHex = Object.fromEntries(
  primitiveTheme.tokens
    .filter((t) => t.path.startsWith('palette.accent.'))
    .map((t) => [t.path.slice('palette.accent.'.length), t.light]),
)

const files = {
  primitive: primitives,
  semantic: buildSemantic(),
  component: buildComponent(),
}
const written: string[] = []
for (const [layer, tree] of Object.entries(files) as [keyof typeof TOKEN_FILES, Json][]) {
  const file = join(TOKENS_DIR, TOKEN_FILES[layer])
  writeFileSync(file, `${JSON.stringify(tree, null, 2)}\n`)
  written.push(file)
}
execFileSync('pnpm', ['exec', 'oxfmt', ...written], {stdio: 'inherit'})
log(`wrote ${written.length} token files`)
const distinct = new Map(snapped.map((s) => [`${s.from} -> ${s.to}`, s.distance]))
log(`snapped ${distinct.size} blue blends to the accent ramp:`)
for (const [pair, distance] of distinct) log(`  ${pair} (OKLab distance ${distance.toFixed(3)})`)
log(`re-hued ${rehuedLog.length} blue-gray blends onto the accent hue`)
log(`AA fixups (${fixups.length}):`)
for (const fixup of fixups) log(`  ${fixup}`)
