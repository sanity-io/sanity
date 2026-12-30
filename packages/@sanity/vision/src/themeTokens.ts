/**
 * Vision's colors and type as UI 5 CSS variables. Each color is a pair of palette steps, the
 * studio card's color in the light and the dark scheme, picked by `light-dark()` as the scheme
 * changes.
 */
function lightDark(light: string, dark: string): string {
  return `light-dark(var(--sui-${light}), var(--sui-${dark}))`
}

/** The colors of the studio card Vision renders in */
export const cardColors = {
  bg: lightDark('white', 'gray-950'),
  fg: lightDark('gray-700', 'gray-300'),
  border: lightDark('gray-200', 'gray-800'),
  mutedFg: lightDark('gray-600', 'gray-400'),
  linkFg: lightDark('blue-600', 'blue-400'),
} as const

/** The editors' syntax colors, which code and results shown outside an editor use too */
export const syntaxColors = {
  keyword: lightDark('magenta-600', 'magenta-400'),
  operator: lightDark('magenta-600', 'magenta-400'),
  property: lightDark('blue-600', 'blue-400'),
  function: lightDark('green-600', 'green-400'),
  variable: lightDark('red-600', 'red-400'),
  constant: lightDark('purple-600', 'purple-400'),
  number: lightDark('purple-600', 'purple-400'),
  boolean: lightDark('purple-600', 'purple-400'),
  string: lightDark('yellow-600', 'yellow-400'),
  comment: lightDark('gray-400', 'gray-600'),
} as const

export const CODE_FONT_FAMILY = 'var(--sui-mono)'
export const TEXT_FONT_FAMILY = 'var(--sui-sans)'

/**
 * The font sizes of UI 5's code type, `--sui-code-0` to `--sui-code-4`, in pixels, for the places
 * that need a size of their own rather than the `font` shorthand those variables hold
 */
export const CODE_FONT_SIZES = [10, 13, 16, 19, 22] as const

/** The line height of UI 5's code type, relative to its font size */
export const CODE_LINE_HEIGHT = 1.5
