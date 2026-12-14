// Generates the static Panda CSS classes behind the responsive layout props of the Studio UI kit
// (`src/ui-kit/props/*.css.ts`). Every class is a literal `css()` call so the build extracts it
// into `bundle.css` and rewrites the call to its class name, leaving no Panda runtime behind.
// Run: `node packages/sanity/scripts/generateUiKitProps.mjs`, then `pnpm exec oxfmt` the output.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const outDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/ui-kit/props')

/** Index 0 is the base value, index n applies from `BREAKPOINTS[n]` px up (theme `media`). */
const BREAKPOINTS = [0, 360, 600, 900, 1200, 1800]

const SPACE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
const NEGATIVE_SPACE = [-9, -8, -7, -6, -5, -4, -3, -2, -1]

/**
 * Enumerated props: one class per value and breakpoint. `css` maps a value to the style object,
 * which may set more than one property (`paddingX`).
 */
const unionProps = {
  space: {
    padding: {values: SPACE, css: (v) => ({padding: `{spacing.${v}}`})},
    paddingX: {values: SPACE, css: (v) => ({paddingInline: `{spacing.${v}}`})},
    paddingY: {values: SPACE, css: (v) => ({paddingBlock: `{spacing.${v}}`})},
    paddingTop: {values: SPACE, css: (v) => ({paddingTop: `{spacing.${v}}`})},
    paddingRight: {values: SPACE, css: (v) => ({paddingRight: `{spacing.${v}}`})},
    paddingBottom: {values: SPACE, css: (v) => ({paddingBottom: `{spacing.${v}}`})},
    paddingLeft: {values: SPACE, css: (v) => ({paddingLeft: `{spacing.${v}}`})},
    margin: {values: [...NEGATIVE_SPACE, ...SPACE, 'auto'], css: (v) => ({margin: spaceOrAuto(v)})},
    marginX: {
      values: [...NEGATIVE_SPACE, ...SPACE, 'auto'],
      css: (v) => ({marginInline: spaceOrAuto(v)}),
    },
    marginY: {
      values: [...NEGATIVE_SPACE, ...SPACE, 'auto'],
      css: (v) => ({marginBlock: spaceOrAuto(v)}),
    },
    marginTop: {
      values: [...NEGATIVE_SPACE, ...SPACE, 'auto'],
      css: (v) => ({marginTop: spaceOrAuto(v)}),
    },
    marginRight: {
      values: [...NEGATIVE_SPACE, ...SPACE, 'auto'],
      css: (v) => ({marginRight: spaceOrAuto(v)}),
    },
    marginBottom: {
      values: [...NEGATIVE_SPACE, ...SPACE, 'auto'],
      css: (v) => ({marginBottom: spaceOrAuto(v)}),
    },
    marginLeft: {
      values: [...NEGATIVE_SPACE, ...SPACE, 'auto'],
      css: (v) => ({marginLeft: spaceOrAuto(v)}),
    },
    gap: {values: SPACE, css: (v) => ({gap: `{spacing.${v}}`})},
    rowGap: {values: SPACE, css: (v) => ({rowGap: `{spacing.${v}}`})},
    columnGap: {values: SPACE, css: (v) => ({columnGap: `{spacing.${v}}`})},
  },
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
      css: (v) => ({display: v}),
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
 */
const varProps = [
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
]

function spaceOrAuto(v) {
  return v === 'auto' ? 'auto' : `{spacing.${v}}`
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

{
  const lines = header()
  for (const name of varProps) {
    const vars = BREAKPOINTS.map((_, i) => `--kit-${kebab(name)}${i === 0 ? '' : `-bp${i}`}`)
    lines.push(`/** \`${name}\`: the custom property each breakpoint reads, set inline */`)
    lines.push(`export const ${name}Vars = ${JSON.stringify(vars)} as const`)
    lines.push(`/** \`${name}\`: one class per breakpoint, reading \`${name}Vars\` */`)
    lines.push(`export const ${name} = [`)
    BREAKPOINTS.forEach((_, index) => {
      // `[…]` is Panda's escape hatch for a raw value under `strictPropertyValues`
      const style = atBreakpoint(index, {[name]: `[var(${vars[index]})]`})
      lines.push(`  css(${JSON.stringify(style)}),`)
    })
    lines.push('] as const')
    lines.push('')
  }
  const target = path.join(outDir, 'free.css.ts')
  fs.writeFileSync(target, lines.join('\n'))
  written.push(target)
}

for (const file of written) process.stdout.write(`${path.relative(process.cwd(), file)}\n`)
