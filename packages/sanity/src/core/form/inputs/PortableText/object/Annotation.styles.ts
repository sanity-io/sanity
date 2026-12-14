import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

export const styles = stylex.create({
  root: {
    textDecoration: 'none',
    display: 'inline',
  },
  default: {
    backgroundColor: semantic['--sanity-color-selectable-default-enabled-bg'],
    borderBottomColor: semantic['--sanity-color-selectable-default-enabled-fg'],
    borderBottomStyle: 'dashed',
    borderBottomWidth: 1,
    color: semantic['--sanity-color-selectable-default-enabled-fg'],
  },
  primary: {
    backgroundColor: semantic['--sanity-color-selectable-primary-enabled-bg'],
    borderBottomColor: semantic['--sanity-color-selectable-primary-enabled-fg'],
    borderBottomStyle: 'dashed',
    borderBottomWidth: 1,
    color: semantic['--sanity-color-selectable-primary-enabled-fg'],
  },
  caution: {
    backgroundColor: semantic['--sanity-color-selectable-caution-enabled-bg'],
    borderBottomColor: semantic['--sanity-color-selectable-caution-enabled-fg'],
    borderBottomStyle: 'dashed',
    borderBottomWidth: 1,
    color: semantic['--sanity-color-selectable-caution-enabled-fg'],
  },
  critical: {
    backgroundColor: semantic['--sanity-color-selectable-critical-enabled-bg'],
    borderBottomColor: semantic['--sanity-color-selectable-critical-enabled-fg'],
    borderBottomStyle: 'dashed',
    borderBottomWidth: 1,
    color: semantic['--sanity-color-selectable-critical-enabled-fg'],
  },
  link: {
    borderBottomStyle: 'solid',
  },
  warning: {
    backgroundColor: semantic['--sanity-color-selectable-caution-hovered-bg'],
  },
  error: {
    backgroundColor: semantic['--sanity-color-selectable-critical-hovered-bg'],
  },
  tooltipBox: {
    minHeight: 0,
    minWidth: 0,
    display: 'block',
    maxWidth: '250px',
  },
})
