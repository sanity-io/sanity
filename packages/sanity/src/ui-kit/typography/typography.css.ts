import {css} from '#styled-system/css'

/*
 * The static classes the typography components share. Size classes live in `fontSize.css.ts`
 * (responsive, generated); everything here is the same at every breakpoint.
 *
 * A property is only ever set by one class of an element (`color` by exactly one of `fg`, `muted`
 * and `accent`, the weight by one weight class), so the cascade never decides between two of them.
 * Colors are the `--card-*` custom properties, so text follows the nearest Card's tone.
 */

const FOCUS_RING =
  '0 0 0 {sizes.focus-ring.width} var(--card-bg-color), 0 0 0 calc({sizes.focus-ring.width} * 3) var(--card-focus-ring-color)'

/**
 * `svg` and `[data-sanity-icon]` descendants that are not the kit's own `Icon` size and position
 * themselves from the text size (v4's `responsiveFont` rules). The kit's `Icon` sets its own.
 */
const icons = {
  '& svg:not([data-ui="Icon"])': {
    '--kit-svg-size': 'calc(round(down, var(--kit-font-size) * 1.125 / 2, 1px) * 2 + 1px)',
    'display': 'inline',
    'maxWidth': 'unset',
  },
  '& svg:not([data-sanity-icon]):not([data-ui="Icon"])': {
    fontSize: 'var(--kit-svg-size)',
    margin:
      'calc((var(--kit-font-line-height) - var(--kit-font-ascender) - var(--kit-font-descender) - var(--kit-svg-size)) / 2)',
  },
} as const

const sanityIcon = {
  fontSize: 'var(--kit-icon-size)',
  margin:
    'calc((var(--kit-font-line-height) - var(--kit-font-ascender) - var(--kit-font-descender) - var(--kit-icon-size)) / 2)',
  verticalAlign: 'baseline',
} as const

/**
 * `:where()` carries no specificity, so the margin props of a component (one class each) win over
 * this reset whatever the order of the rules.
 */
const resetMargin: object = {':where(&)': {margin: 0}}

/**
 * The links of the text, except a kit `Link`: that one sets all of this itself, with one class per
 * rule, so that a call site's `&&` override of its color is not met by a more specific kit rule.
 * `:where()` keeps the selector as specific as a plain `& a`.
 */
const LINK = '& a:where(:not([data-ui="Link"]))'

const link = {
  'textDecoration': 'none',
  'borderRadius': '{radii.1}',
  'color': 'var(--card-link-color)',
  'outline': 'none',
  '@media (hover: hover)': {
    '&:hover': {textDecoration: 'underline'},
  },
  '&:focus-visible': {boxShadow: FOCUS_RING},
} as const

/** `Text` */
export const textBase = css({
  'fontFamily': '{fonts.sans}',
  ...resetMargin,
  '& code': {
    fontFamily: '{fonts.mono}',
    borderRadius: '{radii.1}',
    backgroundColor: 'var(--card-code-bg-color)',
    color: 'var(--card-code-fg-color)',
  },
  [LINK]: link,
  '& strong': {fontWeight: '{fontWeights.text.bold}'},
  ...icons,
  '& [data-sanity-icon]:not([data-ui="Icon"])': {
    ...sanityIcon,
    color: 'var(--card-icon-color)',
  },
})

/** `Heading` */
export const headingBase = css({
  'fontFamily': '{fonts.sans}',
  ...resetMargin,
  '& code': {fontFamily: '{fonts.mono}', borderRadius: '{radii.1}'},
  [LINK]: link,
  '& strong': {fontWeight: '{fontWeights.heading.bold}'},
  ...icons,
  '& [data-sanity-icon]:not([data-ui="Icon"])': sanityIcon,
})

/** `Label` */
export const labelBase = css({
  'fontFamily': '{fonts.sans}',
  'textTransform': 'uppercase',
  ...resetMargin,
  '& code': {fontFamily: '{fonts.mono}', borderRadius: '{radii.1}'},
  [LINK]: {textDecoration: 'none', borderRadius: '{radii.1}'},
  ...icons,
  '& [data-sanity-icon]:not([data-ui="Icon"])': sanityIcon,
})

/** `Code` */
export const codeBase = css({
  'fontFamily': '{fonts.mono}',
  ...resetMargin,
  '& code': {fontFamily: 'inherit'},
  [LINK]: {
    color: 'inherit',
    textDecoration: 'underline',
    borderRadius: '{radii.1}',
  },
  ...icons,
  '& [data-sanity-icon]:not([data-ui="Icon"])': sanityIcon,
})

/** Syntax highlighting of `react-refractor` (`code.refractor .token.<type>`) */
export const codeSyntax = css({
  '& code.refractor .token': {
    '&.atrule': {color: '{colors.syntax.atrule}'},
    '&.attr-name': {color: '{colors.syntax.attr-name}'},
    '&.attr-value': {color: '{colors.syntax.attr-value}'},
    '&.attribute': {color: '{colors.syntax.attribute}'},
    '&.boolean': {color: '{colors.syntax.boolean}'},
    '&.builtin': {color: '{colors.syntax.builtin}'},
    '&.cdata': {color: '{colors.syntax.cdata}'},
    '&.char': {color: '{colors.syntax.char}'},
    '&.class': {color: '{colors.syntax.class}'},
    '&.class-name': {color: '{colors.syntax.class-name}'},
    '&.comment': {color: '{colors.syntax.comment}'},
    '&.constant': {color: '{colors.syntax.constant}'},
    '&.deleted': {color: '{colors.syntax.deleted}'},
    '&.doctype': {color: '{colors.syntax.doctype}'},
    '&.entity': {color: '{colors.syntax.entity}'},
    '&.function': {color: '{colors.syntax.function}'},
    '&.hexcode': {color: '{colors.syntax.hexcode}'},
    '&.id': {color: '{colors.syntax.id}'},
    '&.important': {color: '{colors.syntax.important}'},
    '&.inserted': {color: '{colors.syntax.inserted}'},
    '&.keyword': {color: '{colors.syntax.keyword}'},
    '&.number': {color: '{colors.syntax.number}'},
    '&.operator': {color: '{colors.syntax.operator}'},
    '&.prolog': {color: '{colors.syntax.prolog}'},
    '&.property': {color: '{colors.syntax.property}'},
    '&.pseudo-class': {color: '{colors.syntax.pseudo-class}'},
    '&.pseudo-element': {color: '{colors.syntax.pseudo-element}'},
    '&.punctuation': {color: '{colors.syntax.punctuation}'},
    '&.regex': {color: '{colors.syntax.regex}'},
    '&.selector': {color: '{colors.syntax.selector}'},
    '&.string': {color: '{colors.syntax.string}'},
    '&.symbol': {color: '{colors.syntax.symbol}'},
    '&.tag': {color: '{colors.syntax.tag}'},
    '&.unit': {color: '{colors.syntax.unit}'},
    '&.url': {color: '{colors.syntax.url}'},
    '&.variable': {color: '{colors.syntax.variable}'},
  },
})

/** Text colors: exactly one is applied to an element */
export const color = {
  fg: css({color: 'var(--card-fg-color)'}),
  muted: css({color: 'var(--card-muted-fg-color)'}),
  accent: css({color: 'var(--card-accent-fg-color)'}),
  // `Code` stays neutral inside a tinted card, as `ui5`'s does: the default surface's code color
  codeFg: css({color: '{colors.surface.default.code-fg}'}),
}

/** `Text` weights */
export const textWeight = {
  regular: css({fontWeight: '{fontWeights.text.regular}'}),
  medium: css({fontWeight: '{fontWeights.text.medium}'}),
  semibold: css({fontWeight: '{fontWeights.text.semibold}'}),
  bold: css({fontWeight: '{fontWeights.text.bold}'}),
}

/** `Heading` weights */
export const headingWeight = {
  regular: css({fontWeight: '{fontWeights.heading.regular}'}),
  medium: css({fontWeight: '{fontWeights.heading.medium}'}),
  semibold: css({fontWeight: '{fontWeights.heading.semibold}'}),
  bold: css({fontWeight: '{fontWeights.heading.bold}'}),
}

/** `Label` and `Eyebrow` weights */
export const labelWeight = {
  regular: css({fontWeight: '{fontWeights.label.regular}'}),
  medium: css({fontWeight: '{fontWeights.label.medium}'}),
  semibold: css({fontWeight: '{fontWeights.label.semibold}'}),
  bold: css({fontWeight: '{fontWeights.label.bold}'}),
}

/** `Code` weights */
export const codeWeight = {
  regular: css({fontWeight: '{fontWeights.code.regular}'}),
  medium: css({fontWeight: '{fontWeights.code.medium}'}),
  semibold: css({fontWeight: '{fontWeights.code.semibold}'}),
  bold: css({fontWeight: '{fontWeights.code.bold}'}),
}

/**
 * Removes the space above the cap height and below the baseline, as `ui5`'s `trim` does: two empty
 * blocks pull the line box in by the size's ascender and descender (`--kit-font-*`, set by the size
 * class).
 */
export const trim = css({
  '&::before, &::after': {
    content: '""',
    display: 'block',
    width: 0,
    height: 0,
  },
  '&::before': {marginBottom: 'calc(var(--kit-font-ascender) * -1)'},
  '&::after': {marginTop: 'calc(var(--kit-font-descender) * -1)'},
})

/** One line: ellipsis. The element, or the inner span of a trimmed one, is the block that clips. */
export const truncateLine = css({
  display: 'block',
  overflow: 'clip',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
})

/**
 * `-webkit-box-orient` and the legacy `-webkit-box` display, which line clamping still needs, are
 * not in Panda's typed style object.
 */
const clamp: object = {
  'display': '-webkit-box',
  'overflow': 'hidden',
  '-webkit-line-clamp': 'var(--kit-line-clamp)',
  '-webkit-box-orient': 'vertical',
}

/** Several lines: `--kit-line-clamp` lines, set inline */
export const truncateClamp = css({...clamp})

/**
 * `tone` on text, icons and spinners: the foreground colors of the surface of that tone, without
 * its background. `neutral` is the default surface.
 */
export const tone = {
  neutral: css({
    '--card-fg-color': '{colors.surface.default.fg}',
    '--card-muted-fg-color': '{colors.surface.default.muted-fg}',
    '--card-icon-color': '{colors.surface.default.icon}',
    '--card-link-color': '{colors.surface.default.link}',
    '--card-accent-fg-color': '{colors.surface.default.accent-fg}',
  }),
  positive: css({
    '--card-fg-color': '{colors.surface.positive.fg}',
    '--card-muted-fg-color': '{colors.surface.positive.muted-fg}',
    '--card-icon-color': '{colors.surface.positive.icon}',
    '--card-link-color': '{colors.surface.positive.link}',
    '--card-accent-fg-color': '{colors.surface.positive.accent-fg}',
  }),
  suggest: css({
    '--card-fg-color': '{colors.surface.suggest.fg}',
    '--card-muted-fg-color': '{colors.surface.suggest.muted-fg}',
    '--card-icon-color': '{colors.surface.suggest.icon}',
    '--card-link-color': '{colors.surface.suggest.link}',
    '--card-accent-fg-color': '{colors.surface.suggest.accent-fg}',
  }),
  caution: css({
    '--card-fg-color': '{colors.surface.caution.fg}',
    '--card-muted-fg-color': '{colors.surface.caution.muted-fg}',
    '--card-icon-color': '{colors.surface.caution.icon}',
    '--card-link-color': '{colors.surface.caution.link}',
    '--card-accent-fg-color': '{colors.surface.caution.accent-fg}',
  }),
  critical: css({
    '--card-fg-color': '{colors.surface.critical.fg}',
    '--card-muted-fg-color': '{colors.surface.critical.muted-fg}',
    '--card-icon-color': '{colors.surface.critical.icon}',
    '--card-link-color': '{colors.surface.critical.link}',
    '--card-accent-fg-color': '{colors.surface.critical.accent-fg}',
  }),
}
