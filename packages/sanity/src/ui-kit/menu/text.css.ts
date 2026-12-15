// Generated once from the theme's `fontSizes.text.*`, `lineHeights.text.*` and `sizes.font.text.*`
// tokens: the text styles of the kit's `Text`, selected by `data-size`. The first and last lines of
// the box are trimmed to the cap height (the `::before`/`::after` margins and the shift down by the
// descender), and icons are centred on the trimmed height, as in `@sanity/ui` v4.
import {css} from '#styled-system/css'

/** A line of text, sized by `data-size` 0 to 4 */
export const text = css({
  'position': 'relative',
  'margin': '0',
  'padding': '1px 0',
  'fontFamily': '{fonts.sans}',
  'fontWeight': '{fontWeights.text.regular}',
  '&[data-weight=medium]': {fontWeight: '{fontWeights.text.medium}'},
  '&[data-weight=semibold]': {fontWeight: '{fontWeights.text.semibold}'},
  '& svg': {display: 'inline', maxWidth: 'unset'},
  '&::before': {content: '""', display: 'block', height: '0'},
  '&::after': {content: '""', display: 'block', height: '0', marginBottom: '-1px'},
  '&[data-size="0"]': {
    'fontSize': '{fontSizes.text.0}',
    'lineHeight': '{lineHeights.text.0}',
    'letterSpacing': '{letterSpacings.text.0}',
    'transform': 'translateY({sizes.font.text.0.descender})',
    '&::before': {
      marginTop: 'calc(-1 * ({sizes.font.text.0.ascender} + {sizes.font.text.0.descender}) - 1px)',
    },
    '--kit-svg-size': 'calc(round(down, {fontSizes.text.0} * 1.125 / 2, 1px) * 2 + 1px)',
    '& svg:not([data-sanity-icon])': {
      fontSize: 'var(--kit-svg-size)',
      margin:
        'calc(({lineHeights.text.0} - {sizes.font.text.0.ascender} - {sizes.font.text.0.descender} - var(--kit-svg-size)) / 2)',
    },
    '& [data-sanity-icon]': {
      fontSize: '{sizes.font.text.0.icon-size}',
      margin:
        'calc(({lineHeights.text.0} - {sizes.font.text.0.ascender} - {sizes.font.text.0.descender} - {sizes.font.text.0.icon-size}) / 2)',
    },
  },
  '&[data-size="1"]': {
    'fontSize': '{fontSizes.text.1}',
    'lineHeight': '{lineHeights.text.1}',
    'letterSpacing': '{letterSpacings.text.1}',
    'transform': 'translateY({sizes.font.text.1.descender})',
    '&::before': {
      marginTop: 'calc(-1 * ({sizes.font.text.1.ascender} + {sizes.font.text.1.descender}) - 1px)',
    },
    '--kit-svg-size': 'calc(round(down, {fontSizes.text.1} * 1.125 / 2, 1px) * 2 + 1px)',
    '& svg:not([data-sanity-icon])': {
      fontSize: 'var(--kit-svg-size)',
      margin:
        'calc(({lineHeights.text.1} - {sizes.font.text.1.ascender} - {sizes.font.text.1.descender} - var(--kit-svg-size)) / 2)',
    },
    '& [data-sanity-icon]': {
      fontSize: '{sizes.font.text.1.icon-size}',
      margin:
        'calc(({lineHeights.text.1} - {sizes.font.text.1.ascender} - {sizes.font.text.1.descender} - {sizes.font.text.1.icon-size}) / 2)',
    },
  },
  '&[data-size="2"]': {
    'fontSize': '{fontSizes.text.2}',
    'lineHeight': '{lineHeights.text.2}',
    'letterSpacing': '{letterSpacings.text.2}',
    'transform': 'translateY({sizes.font.text.2.descender})',
    '&::before': {
      marginTop: 'calc(-1 * ({sizes.font.text.2.ascender} + {sizes.font.text.2.descender}) - 1px)',
    },
    '--kit-svg-size': 'calc(round(down, {fontSizes.text.2} * 1.125 / 2, 1px) * 2 + 1px)',
    '& svg:not([data-sanity-icon])': {
      fontSize: 'var(--kit-svg-size)',
      margin:
        'calc(({lineHeights.text.2} - {sizes.font.text.2.ascender} - {sizes.font.text.2.descender} - var(--kit-svg-size)) / 2)',
    },
    '& [data-sanity-icon]': {
      fontSize: '{sizes.font.text.2.icon-size}',
      margin:
        'calc(({lineHeights.text.2} - {sizes.font.text.2.ascender} - {sizes.font.text.2.descender} - {sizes.font.text.2.icon-size}) / 2)',
    },
  },
  '&[data-size="3"]': {
    'fontSize': '{fontSizes.text.3}',
    'lineHeight': '{lineHeights.text.3}',
    'letterSpacing': '{letterSpacings.text.3}',
    'transform': 'translateY({sizes.font.text.3.descender})',
    '&::before': {
      marginTop: 'calc(-1 * ({sizes.font.text.3.ascender} + {sizes.font.text.3.descender}) - 1px)',
    },
    '--kit-svg-size': 'calc(round(down, {fontSizes.text.3} * 1.125 / 2, 1px) * 2 + 1px)',
    '& svg:not([data-sanity-icon])': {
      fontSize: 'var(--kit-svg-size)',
      margin:
        'calc(({lineHeights.text.3} - {sizes.font.text.3.ascender} - {sizes.font.text.3.descender} - var(--kit-svg-size)) / 2)',
    },
    '& [data-sanity-icon]': {
      fontSize: '{sizes.font.text.3.icon-size}',
      margin:
        'calc(({lineHeights.text.3} - {sizes.font.text.3.ascender} - {sizes.font.text.3.descender} - {sizes.font.text.3.icon-size}) / 2)',
    },
  },
  '&[data-size="4"]': {
    'fontSize': '{fontSizes.text.4}',
    'lineHeight': '{lineHeights.text.4}',
    'letterSpacing': '{letterSpacings.text.4}',
    'transform': 'translateY({sizes.font.text.4.descender})',
    '&::before': {
      marginTop: 'calc(-1 * ({sizes.font.text.4.ascender} + {sizes.font.text.4.descender}) - 1px)',
    },
    '--kit-svg-size': 'calc(round(down, {fontSizes.text.4} * 1.125 / 2, 1px) * 2 + 1px)',
    '& svg:not([data-sanity-icon])': {
      fontSize: 'var(--kit-svg-size)',
      margin:
        'calc(({lineHeights.text.4} - {sizes.font.text.4.ascender} - {sizes.font.text.4.descender} - var(--kit-svg-size)) / 2)',
    },
    '& [data-sanity-icon]': {
      fontSize: '{sizes.font.text.4.icon-size}',
      margin:
        'calc(({lineHeights.text.4} - {sizes.font.text.4.ascender} - {sizes.font.text.4.descender} - {sizes.font.text.4.icon-size}) / 2)',
    },
  },
})
