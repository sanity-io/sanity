import {css} from '#styled-system/css'

export const groupChangeContainer = css({
  '--field-change-error': '{colors.solid.critical.enabled.bg}',
  '--diff-inspect-padding-xsmall': '{spacing.1}',
  '--diff-inspect-padding-small': '{spacing.2}',

  'position': 'relative',
  'padding': 'var(--diff-inspect-padding-xsmall) var(--diff-inspect-padding-small)',

  '&::before': {
    content: '""',
    display: 'block',
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    borderLeft: '1px solid var(--card-border-color)',
  },

  '&[data-error]:hover::before, &[data-revert-group-hover]:hover::before, &[data-revert-all-groups-hover]::before':
    {
      borderLeft: '2px solid var(--field-change-error)',
    },
})
