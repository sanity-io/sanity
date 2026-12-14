import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

export const styles = stylex.create({
  root: {
    textDecoration: 'none',
    display: 'inline',
  },
  default: {
    backgroundColor: semantic['--sanity-color-selectable-default-enabled-bg'],
    borderBottom: `1px dashed ${semantic['--sanity-color-selectable-default-enabled-fg']}`,
    color: semantic['--sanity-color-selectable-default-enabled-fg'],
  },
  primary: {
    backgroundColor: semantic['--sanity-color-selectable-primary-enabled-bg'],
    borderBottom: `1px dashed ${semantic['--sanity-color-selectable-primary-enabled-fg']}`,
    color: semantic['--sanity-color-selectable-primary-enabled-fg'],
  },
  caution: {
    backgroundColor: semantic['--sanity-color-selectable-caution-enabled-bg'],
    borderBottom: `1px dashed ${semantic['--sanity-color-selectable-caution-enabled-fg']}`,
    color: semantic['--sanity-color-selectable-caution-enabled-fg'],
  },
  critical: {
    backgroundColor: semantic['--sanity-color-selectable-critical-enabled-bg'],
    borderBottom: `1px dashed ${semantic['--sanity-color-selectable-critical-enabled-fg']}`,
    color: semantic['--sanity-color-selectable-critical-enabled-fg'],
  },
  linkPrimary: {
    borderBottom: `1px solid ${semantic['--sanity-color-selectable-primary-enabled-fg']}`,
  },
  linkCaution: {
    borderBottom: `1px solid ${semantic['--sanity-color-selectable-caution-enabled-fg']}`,
  },
  linkCritical: {
    borderBottom: `1px solid ${semantic['--sanity-color-selectable-critical-enabled-fg']}`,
  },
  warning: {
    backgroundColor: semantic['--sanity-color-selectable-caution-hovered-bg'],
  },
  error: {
    backgroundColor: semantic['--sanity-color-selectable-critical-hovered-bg'],
  },
  tooltipBox: {
    display: 'block',
    maxWidth: '250px',
  },
})
