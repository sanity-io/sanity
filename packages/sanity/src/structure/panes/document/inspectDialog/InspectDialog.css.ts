import {css} from '#styled-system/css'

const CODE_FONT = 'var(--sui-code-1)'

export const jsonInspectorWrapper = css({
  '& .json-inspector, & .json-inspector .json-inspector__selection': {
    font: CODE_FONT,
    color: 'var(--card-code-fg-color)',
  },
  '& .json-inspector .json-inspector__leaf': {
    paddingLeft: 'var(--sui-space-4)',
  },
  '& .json-inspector .json-inspector__leaf.json-inspector__leaf_root': {
    paddingTop: 'var(--sui-space-3)',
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
    font: CODE_FONT,
  },
  '& .json-inspector .json-inspector__leaf_expanded.json-inspector__leaf_composite > .json-inspector__line::before':
    {
      content: '"▾ "',
      font: CODE_FONT,
    },
  '& .json-inspector .json-inspector__radio, & .json-inspector .json-inspector__flatpath': {
    display: 'none',
  },
  '& .json-inspector .json-inspector__value': {
    marginLeft: 'calc(var(--sui-space-4) / 2)',
  },
  '& .json-inspector > .json-inspector__leaf_root > .json-inspector__line > .json-inspector__key + .json-inspector__value':
    {
      margin: 0,
    },
  '& .json-inspector .json-inspector__key': {
    color: 'var(--sanity-color-syntax-property)',
  },
  '& .json-inspector .json-inspector__value_helper, & .json-inspector .json-inspector__value_null':
    {
      color: 'var(--sanity-color-syntax-constant)',
    },
  '& .json-inspector .json-inspector__not-found': {
    paddingTop: 'var(--sui-space-3)',
  },
  '& .json-inspector .json-inspector__value_string': {
    color: 'var(--sanity-color-syntax-string)',
  },
  '& .json-inspector .json-inspector__value_boolean': {
    color: 'var(--sanity-color-syntax-boolean)',
  },
  '& .json-inspector .json-inspector__value_number': {
    color: 'var(--sanity-color-syntax-number)',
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

export const tabPanel = css({
  outline: 'none',
})
