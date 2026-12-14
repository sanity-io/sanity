// Generates the static Panda CSS classes behind the responsive layout props of the Studio UI kit
// (`src/ui-kit/props/*.css.ts`). Every class is a literal `css()` call so the build extracts it
// into `bundle.css` and rewrites the call to its class name, leaving no Panda runtime behind.
// Run (after `panda codegen`): `pnpm --filter sanity generate:ui-kit-props`, then format the output
// with oxfmt.
//
// Two designs, whichever is cheaper for the prop:
// - enumerated props (`display`, `overflow`, `radius`, …) get one class per value and breakpoint;
// - free props get one class per breakpoint, reading a custom property that the component sets
//   inline. The space props (`padding*`, `margin*`, `gap`, `inset`, …) are free props whose inline
//   value is the CSS variable of the space step (`var(--sanity-…)`, from `spaceTokens.ts`), so the
//   ten steps, the negative ones and `auto` cost no classes of their own.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'

import {BREAKPOINTS} from '../src/ui-kit/theme/breakpoints.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.resolve(here, '../src/ui-kit/props')

const SPACE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

/**
 * Enumerated props: one class per value and breakpoint. `css` maps a value to the style object,
 * which may set more than one property (`paddingX`).
 */
const unionProps = {
  layout: {
    display: {
      values: [
        'none',
        'block',
        'inline-block',
        'inline',
        'flex',
        'inline-flex',
        'grid',
        'inline-grid',
        'contents',
      ],
      // `hidden` keeps winning over the display a component sets, like v4's `&:not([hidden])`,
      // without raising the specificity of the class
      css: (v) => ({'&:where(:not([hidden]))': {display: v}}),
    },
    sizing: {
      values: ['content', 'border'],
      css: (v) => ({boxSizing: v === 'content' ? 'content-box' : 'border-box'}),
    },
    container: {
      values: [0, 1, 2, 3, 4, 5, 'auto'],
      css: (v) => ({maxWidth: v === 'auto' ? 'none' : `{sizes.container.${v}}`}),
    },
    flexDirection: {
      values: ['row', 'row-reverse', 'column', 'column-reverse'],
      css: (v) => ({flexDirection: v}),
    },
    flexWrap: {values: ['wrap', 'nowrap', 'wrap-reverse'], css: (v) => ({flexWrap: v})},
    alignItems: {
      values: ['flex-start', 'flex-end', 'center', 'baseline', 'stretch'],
      css: (v) => ({alignItems: v}),
    },
    justifyContent: {
      values: ['flex-start', 'flex-end', 'center', 'space-between', 'space-around', 'space-evenly'],
      css: (v) => ({justifyContent: v}),
    },
    alignSelf: {
      values: ['auto', 'flex-start', 'flex-end', 'center', 'baseline', 'stretch'],
      css: (v) => ({alignSelf: v}),
    },
    overflow: {
      values: ['visible', 'hidden', 'auto', 'scroll', 'clip'],
      css: (v) => ({overflow: v}),
    },
    overflowX: {
      values: ['visible', 'hidden', 'auto', 'scroll', 'clip'],
      css: (v) => ({overflowX: v}),
    },
    overflowY: {
      values: ['visible', 'hidden', 'auto', 'scroll', 'clip'],
      css: (v) => ({overflowY: v}),
    },
    position: {
      values: ['static', 'relative', 'absolute', 'fixed', 'sticky'],
      css: (v) => ({position: v}),
    },
    textAlign: {
      values: ['left', 'right', 'center', 'justify', 'start', 'end'],
      css: (v) => ({textAlign: v}),
    },
  },
  shape: {
    // One class each: a `button` Card's `border: 0` reset is `:where()`, so a call site's own
    // `&&` override of the border also wins over this class
    border: {values: [true, false], css: (v) => ({border: borderValue(v)})},
    borderTop: {values: [true, false], css: (v) => ({borderTop: borderValue(v)})},
    borderRight: {values: [true, false], css: (v) => ({borderRight: borderValue(v)})},
    borderBottom: {values: [true, false], css: (v) => ({borderBottom: borderValue(v)})},
    borderLeft: {values: [true, false], css: (v) => ({borderLeft: borderValue(v)})},
    radius: {
      values: [0, 1, 2, 3, 4, 5, 6, 'full'],
      css: (v) => ({borderRadius: v === 'full' ? '9999px' : `{radii.${v}}`}),
    },
    shadow: {
      values: [0, 1, 2, 3, 4, 5],
      css: (v) => ({boxShadow: v === 0 ? 'none' : `{shadows.elevation.${v}}`}),
    },
  },
}

/**
 * Free-valued props: the component writes the value to a custom property in the inline `style`
 * (`--kit-flex-basis`, `--kit-flex-basis-bp2`, …) and one static class per breakpoint reads it.
 * `css` maps the `var()` of the custom property to the style of the class (default: the prop's
 * own CSS property).
 */
const varProps = {
  free: [
    'flex',
    'flexGrow',
    'flexShrink',
    'flexBasis',
    'width',
    'minWidth',
    'maxWidth',
    'height',
    'minHeight',
    'maxHeight',
    'gridTemplateColumns',
    'gridTemplateRows',
    'gridAutoRows',
    'gridAutoColumns',
    'gridAutoFlow',
    'gridColumn',
    'gridColumnStart',
    'gridColumnEnd',
    'gridRow',
    'gridRowStart',
    'gridRowEnd',
    'zIndex',
  ].map((name) => ({name, css: (ref) => ({[name]: ref})})),
  // The inline value is a step of the space scale, `auto` or `inherit`: `toSpace()` in
  // `props/resolve.ts` turns it into the CSS variable of the step, `calc(-1 * var(…))` for a
  // negative one
  space: [
    ...['padding', 'margin'].flatMap((base) => [
      {name: base, css: (ref) => ({[base]: ref})},
      {name: `${base}X`, css: (ref) => ({[`${base}Inline`]: ref})},
      {name: `${base}Y`, css: (ref) => ({[`${base}Block`]: ref})},
      ...['Top', 'Right', 'Bottom', 'Left'].map((side) => ({
        name: `${base}${side}`,
        css: (ref) => ({[`${base}${side}`]: ref}),
      })),
    ]),
    ...['gap', 'rowGap', 'columnGap', 'inset', 'top', 'right', 'bottom', 'left'].map((name) => ({
      name,
      css: (ref) => ({[name]: ref}),
    })),
    // v4 `Inline`: the negative margin and the children's padding that make the gap, applied to
    // the root. The inline value is the gap itself (`0.5` is half of space 1)
    {
      name: 'inlineGap',
      css: (ref) => ({
        'margin': `[calc(-1 * ${ref}) 0 0 calc(-1 * ${ref})]`,
        '& > div': {padding: `[${ref} 0 0 ${ref}]`},
      }),
    },
  ],
}

function borderValue(v) {
  return v ? '{sizes.size.border-width} solid var(--card-border-color)' : '0'
}

function kebab(name) {
  return name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
}

function atBreakpoint(index, style) {
  if (index === 0) return style
  // theme `media[index - 1]`
  return {[`@media screen and (min-width: ${BREAKPOINTS[index]}px)`]: style}
}

function key(value) {
  return typeof value === 'number' && value >= 0 ? String(value) : JSON.stringify(String(value))
}

function header() {
  return [
    '// Generated by `node packages/sanity/scripts/generateUiKitProps.mjs`. Do not edit.',
    "import {css} from '#styled-system/css'",
    '',
  ]
}

const written = []

for (const [file, props] of Object.entries(unionProps)) {
  const lines = header()
  for (const [name, def] of Object.entries(props)) {
    lines.push(`/** \`${name}\`: one record of classes per breakpoint, keyed by value */`)
    lines.push(`export const ${name} = [`)
    BREAKPOINTS.forEach((_, index) => {
      lines.push('  {')
      for (const value of def.values) {
        lines.push(
          `    ${key(value)}: css(${JSON.stringify(atBreakpoint(index, def.css(value)))}),`,
        )
      }
      lines.push('  },')
    })
    lines.push('] as const')
    lines.push('')
  }
  const target = path.join(outDir, `${file}.css.ts`)
  fs.writeFileSync(target, lines.join('\n'))
  written.push(target)
}

function writeVarProps(file, props) {
  const lines = header()
  for (const {name, css} of props) {
    const vars = BREAKPOINTS.map((_, i) => `--kit-${kebab(name)}${i === 0 ? '' : `-bp${i}`}`)
    lines.push(`/** \`${name}\`: the custom property each breakpoint reads, set inline */`)
    lines.push(`export const ${name}Vars = ${JSON.stringify(vars)} as const`)
    lines.push(`/** \`${name}\`: one class per breakpoint, reading \`${name}Vars\` */`)
    lines.push(`export const ${name} = [`)
    BREAKPOINTS.forEach((_, index) => {
      // `[…]` is Panda's escape hatch for a raw value under `strictPropertyValues`
      const style = atBreakpoint(index, rawValues(css(`var(${vars[index]})`)))
      lines.push(`  css(${JSON.stringify(style)}),`)
    })
    lines.push('] as const')
    lines.push('')
  }
  const target = path.join(outDir, file)
  fs.writeFileSync(target, lines.join('\n'))
  written.push(target)
}

/** Wraps the plain `var()` values of a style in Panda's raw value escape hatch */
function rawValues(style) {
  return Object.fromEntries(
    Object.entries(style).map(([key, value]) => [
      key,
      typeof value === 'object' ? rawValues(value) : /^\[.*\]$/.test(value) ? value : `[${value}]`,
    ]),
  )
}

writeVarProps('free.css.ts', varProps.free)
writeVarProps('space.css.ts', varProps.space)

{
  // The CSS variable Panda gives each step of the space scale (`hash: true` hashes the names), from
  // the generated token runtime, so that the kit ships none of Panda's runtime
  const {token} = await import(
    pathToFileURL(path.resolve(here, '../styled-system/tokens/index.js'))
  )
  const entries = SPACE.map((step) => {
    const ref = token.var(`spacing.${step}`)
    if (!ref) throw new Error(`The token spacing.${step} is missing: run \`panda codegen\``)
    return `  ${step}: ${JSON.stringify(ref)},`
  })
  const target = path.join(outDir, 'spaceTokens.ts')
  fs.writeFileSync(
    target,
    [
      '// Generated by `node packages/sanity/scripts/generateUiKitProps.mjs`. Do not edit.',
      '',
      '/** The CSS variable of each step of the space scale (`spacing.<step>`), as Panda hashes it */',
      'export const spaceVars = {',
      ...entries,
      '} as const',
      '',
    ].join('\n'),
  )
  written.push(target)
}

for (const file of written) process.stdout.write(`${path.relative(process.cwd(), file)}\n`)
