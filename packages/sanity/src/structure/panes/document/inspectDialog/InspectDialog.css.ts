import {css} from '#styled-system/css'

const CODE_FONT = {
  fontFamily: '{fonts.mono}',
  fontSize: '{fontSizes.code.1}',
  lineHeight: '{lineHeights.code.1}',
} as const

export const jsonInspectorWrapper = css({
  '& .json-inspector, & .json-inspector .json-inspector__selection': {
    ...CODE_FONT,
    color: 'var(--card-code-fg-color)',
  },

  '& .json-inspector .json-inspector__leaf': {
    paddingLeft: '{spacing.4}',
  },

  '& .json-inspector .json-inspector__leaf.json-inspector__leaf_root': {
    paddingTop: '{spacing.3}',
    paddingLeft: 0,
  },

  '& .json-inspector > .json-inspector__leaf_root > .json-inspector__line > .json-inspector__key': {
    display: 'none',
  },

  '& .json-inspector .json-inspector__line': {
    display: 'block',
    position: 'relative',
    cursor: 'default',
  },

  '& .json-inspector .json-inspector__line::after': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: '-200px',
    right: '-50px',
    bottom: 0,
    zIndex: -1,
    pointerEvents: 'none',
  },

  '& .json-inspector .json-inspector__line:hover::after': {
    background: 'var(--card-code-bg-color)',
  },

  '& .json-inspector .json-inspector__leaf_composite > .json-inspector__line': {
    cursor: 'pointer',
  },

  '& .json-inspector .json-inspector__leaf_composite > .json-inspector__line::before': {
    content: '"▸ "',
    marginLeft: 'calc(0 - {spacing.4} + 3px)',
    fontSize: '{fontSizes.code.1}',
    lineHeight: '{lineHeights.code.1}',
  },

  '& .json-inspector .json-inspector__leaf_expanded.json-inspector__leaf_composite > .json-inspector__line::before':
    {
      content: '"▾ "',
      fontSize: '{fontSizes.code.1}',
      lineHeight: '{lineHeights.code.1}',
    },

  '& .json-inspector .json-inspector__radio, & .json-inspector .json-inspector__flatpath': {
    display: 'none',
  },

  '& .json-inspector .json-inspector__value': {
    marginLeft: 'calc({spacing.4} / 2)',
  },

  '& .json-inspector > .json-inspector__leaf_root > .json-inspector__line > .json-inspector__key + .json-inspector__value':
    {
      margin: 0,
    },

  '& .json-inspector .json-inspector__key': {
    color: '{colors.syntax.property}',
  },

  '& .json-inspector .json-inspector__value_helper, & .json-inspector .json-inspector__value_null':
    {
      color: '{colors.syntax.constant}',
    },

  '& .json-inspector .json-inspector__not-found': {
    paddingTop: '{spacing.3}',
  },

  '& .json-inspector .json-inspector__value_string': {
    color: '{colors.syntax.string}',
  },

  '& .json-inspector .json-inspector__value_boolean': {
    color: '{colors.syntax.boolean}',
  },

  '& .json-inspector .json-inspector__value_number': {
    color: '{colors.syntax.number}',
  },

  '& .json-inspector .json-inspector__show-original': {
    display: 'inline-block',
    padding: '0 6px',
    cursor: 'pointer',
  },

  '& .json-inspector .json-inspector__show-original:hover': {
    color: 'inherit',
  },

  '& .json-inspector .json-inspector__show-original::before': {
    content: '"↔"',
  },

  '& .json-inspector .json-inspector__show-original:hover::after': {
    content: '" expand"',
  },
})
