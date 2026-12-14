import {css} from '#styled-system/css'

const root = css.raw({
  'textDecoration': 'none',
  'display': 'inline',

  '&[data-link]': {
    borderBottomStyle: 'solid',
  },

  '&[data-custom-markers]': {
    backgroundColor: 'light-dark({colors.palette.purple.50}, {colors.palette.purple.950})',
  },

  '&[data-warning]': {
    backgroundColor: '{colors.bleed.caution.hovered.bg}',
  },

  '&[data-error]': {
    backgroundColor: '{colors.bleed.critical.hovered.bg}',
  },
})

/** The tone of an annotation; the link, markers, warning and error states follow the tone */
export const tone = {
  default: css(root, {
    backgroundColor: '{colors.selectable.default.enabled.bg}',
    borderBottom: '1px dashed {colors.selectable.default.enabled.fg}',
    color: '{colors.selectable.default.enabled.fg}',
  }),
  primary: css(root, {
    backgroundColor: '{colors.selectable.primary.enabled.bg}',
    borderBottom: '1px dashed {colors.selectable.primary.enabled.fg}',
    color: '{colors.selectable.primary.enabled.fg}',
  }),
  caution: css(root, {
    backgroundColor: '{colors.selectable.caution.enabled.bg}',
    borderBottom: '1px dashed {colors.selectable.caution.enabled.fg}',
    color: '{colors.selectable.caution.enabled.fg}',
  }),
  critical: css(root, {
    backgroundColor: '{colors.selectable.critical.enabled.bg}',
    borderBottom: '1px dashed {colors.selectable.critical.enabled.fg}',
    color: '{colors.selectable.critical.enabled.fg}',
  }),
} as const

export const tooltipBox = css({
  maxWidth: '250px',
})
