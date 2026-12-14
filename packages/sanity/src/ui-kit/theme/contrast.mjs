// Picks the text colours of the pressed and selected states of a `Card`, a `button` Card and a
// `Button`, from the theme's own tokens, so that the text on the painted state background keeps a
// contrast of 4.5:1 (WCAG AA) in the light and the dark scheme. The theme states the colours of
// `fg`, `muted-fg` and `icon` for each state, but not of the link and accent colours, which would
// keep the colours of the surface and read poorly on a saturated state background.
// Used by `theme/generateTokens.mjs` and `controls/internal/generate.mjs`.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))

/** The contrast text needs: WCAG AA for body text */
export const MIN_CONTRAST = 4.5

const resolved = JSON.parse(
  fs.readFileSync(
    path.resolve(here, '../../../../@repo/eval-sanity-theme/generated/resolved.json'),
    'utf8',
  ),
)

const SCHEMES = ['light', 'dark']

function parseColor(value) {
  const match = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(value.trim())
  if (!match) throw new Error(`Cannot read the colour ${value}: use a 6 or 8 digit hex colour`)
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(match[1].slice(i, i + 2), 16))
  return {r, g, b, a: match[2] ? Number.parseInt(match[2], 16) / 255 : 1}
}

function over(color, base) {
  const a = color.a
  return {
    r: color.r * a + base.r * (1 - a),
    g: color.g * a + base.g * (1 - a),
    b: color.b * a + base.b * (1 - a),
    a: 1,
  }
}

function luminance({r, g, b}) {
  const channel = (value) => {
    const c = value / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

/** The contrast ratio of the text colour `fg` on the opaque background `bg` */
function contrast(fg, bg) {
  const [high, low] = [luminance(over(fg, bg)), luminance(bg)].sort((a, b) => b - a)
  return (high + 0.05) / (low + 0.05)
}

/** The colour of a token path of `resolved.json` (`color.surface.default.bg`, `palette.black`) */
function colorOf(scheme, tokenPath) {
  const value = resolved[scheme][tokenPath]
  if (value === undefined) throw new Error(`missing theme token ${tokenPath}`)
  return parseColor(value)
}

/** The Panda reference of a path of `resolved.json` */
function reference(tokenPath) {
  return `{colors.${tokenPath.replace(/^color\./, '')}}`
}

/** One value for both schemes, or the two of them in `light-dark()` */
function lightDark(byScheme) {
  return byScheme.light === byScheme.dark
    ? reference(byScheme.light)
    : `light-dark(${reference(byScheme.light)}, ${reference(byScheme.dark)})`
}

/**
 * The text colours of a state whose painted background is `backgroundPath` (a token path), over
 * the surface `surfacePath`. `fg`, `muted` and `icon` name the state's own text tokens, `link` and
 * `accent` the ones inherited from the surface. Returns the Panda value of each text role that
 * has to change to keep `MIN_CONTRAST` in both schemes, and nothing for a role that already does:
 * the first of the role's own token, the foreground chosen for the state, the foreground of the
 * surface and of the default surface, and black and white, that keeps the contrast.
 *
 * `fg` and `muted` are what the state sets itself; `link` and `accent` follow the foreground of
 * the state when theirs fail, as `var(--card-fg-color)`.
 */
export function safeTextRoles(options) {
  const {backgroundPath, surfacePath, surfaceTone, tokens} = options
  const result = {}

  const background = {}
  for (const scheme of SCHEMES) {
    background[scheme] = over(colorOf(scheme, backgroundPath), colorOf(scheme, surfacePath))
  }
  const passes = (scheme, tokenPath) =>
    contrast(colorOf(scheme, tokenPath), background[scheme]) >= MIN_CONTRAST

  const fallbacks = [
    `color.surface.${surfaceTone}.fg`,
    'color.surface.default.fg',
    'palette.black',
    'palette.white',
  ]
  // The first candidate that keeps the contrast. Where none does (the theme has no colour that
  // reads on its own `suggest` selected background in the light scheme: white has 4.4:1, the best
  // there is), the one with the most contrast
  const pick = (scheme, candidates) =>
    candidates.find((candidate) => passes(scheme, candidate)) ??
    candidates.reduce((best, candidate) =>
      contrast(colorOf(scheme, candidate), background[scheme]) >
      contrast(colorOf(scheme, best), background[scheme])
        ? candidate
        : best,
    )

  const fg = {}
  for (const scheme of SCHEMES) fg[scheme] = pick(scheme, [tokens.fg, ...fallbacks])
  if (fg.light !== tokens.fg || fg.dark !== tokens.fg) result.fg = lightDark(fg)

  const muted = {}
  for (const scheme of SCHEMES) muted[scheme] = pick(scheme, [tokens.muted, fg[scheme]])
  if (muted.light !== tokens.muted || muted.dark !== tokens.muted) {
    result.muted =
      muted.light === fg.light && muted.dark === fg.dark ? 'var(--card-fg-color)' : lightDark(muted)
  }

  for (const role of ['link', 'accent']) {
    const natural = tokens[role]
    if (!natural) {
      // No token of the surface to keep: the role follows the foreground of the state
      result[role] = 'var(--card-fg-color)'
      continue
    }
    if (SCHEMES.every((scheme) => passes(scheme, natural) || natural === fg[scheme])) continue
    result[role] = 'var(--card-fg-color)'
  }
  return result
}

/** The text roles of a Card state, from the tokens of the theme: see `safeTextRoles` */
export function cardStateTextRoles(options) {
  const {selectableTone, state, surfaceTone} = options
  return safeTextRoles({
    backgroundPath: `color.selectable.${selectableTone}.${state}.bg`,
    surfacePath: `color.surface.${surfaceTone}.bg`,
    surfaceTone,
    tokens: {
      fg: `color.selectable.${selectableTone}.${state}.fg`,
      muted: `color.selectable.${selectableTone}.${state}.muted-fg`,
      link: `color.surface.${surfaceTone}.link`,
      accent: `color.surface.${surfaceTone}.accent-fg`,
    },
  })
}

/** The text roles of a Button state: `mode` is `solid`, `ghost` or `bleed` */
export function buttonStateTextRoles(options) {
  const {mode, state, tone} = options
  return safeTextRoles({
    backgroundPath: `color.${mode}.${tone}.${state}.bg`,
    surfacePath: 'color.surface.default.bg',
    surfaceTone: 'default',
    tokens: {
      fg: `color.${mode}.${tone}.${state}.fg`,
      muted: `color.${mode}.${tone}.${state}.muted-fg`,
    },
  })
}
