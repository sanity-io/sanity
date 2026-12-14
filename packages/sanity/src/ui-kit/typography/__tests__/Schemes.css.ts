import {css} from '#styled-system/css'

/*
 * What `KitProvider` and `Card` set for the kit once they land: the `--card-*` variables of the
 * default surface, from the theme tokens. The stories of the typography and display areas wrap
 * their content in it so they render without the rest of the kit.
 */
export const scheme = css({
  '--card-bg-color': '{colors.surface.default.bg}',
  '--card-fg-color': '{colors.surface.default.fg}',
  '--card-border-color': '{colors.surface.default.border}',
  '--card-icon-color': '{colors.surface.default.icon}',
  '--card-muted-bg-color': '{colors.surface.default.muted-bg}',
  '--card-muted-fg-color': '{colors.surface.default.muted-fg}',
  '--card-link-color': '{colors.surface.default.link}',
  '--card-code-bg-color': '{colors.surface.default.code-bg}',
  '--card-code-fg-color': '{colors.surface.default.code-fg}',
  '--card-accent-fg-color': '{colors.surface.default.accent-fg}',
  '--card-focus-ring-color': '{colors.focus-ring}',
  '--card-hairline-hard-color': '{colors.surface.default.border}',
  '--card-skeleton-color-from': '{colors.surface.default.skeleton-from}',
  '--card-skeleton-color-to': '{colors.surface.default.skeleton-to}',
  '--card-kbd-bg-color': '{colors.surface.default.kbd-bg}',
  '--card-kbd-fg-color': '{colors.surface.default.kbd-fg}',
  '--card-kbd-border-color': '{colors.surface.default.kbd-border}',

  '--card-badge-default-bg-color': '{colors.badge.default.bg}',
  '--card-badge-default-fg-color': '{colors.badge.default.fg}',
  '--card-badge-neutral-bg-color': '{colors.badge.default.bg}',
  '--card-badge-neutral-fg-color': '{colors.badge.default.fg}',
  '--card-badge-primary-bg-color': '{colors.badge.primary.bg}',
  '--card-badge-primary-fg-color': '{colors.badge.primary.fg}',
  '--card-badge-suggest-bg-color': '{colors.badge.suggest.bg}',
  '--card-badge-suggest-fg-color': '{colors.badge.suggest.fg}',
  '--card-badge-positive-bg-color': '{colors.badge.positive.bg}',
  '--card-badge-positive-fg-color': '{colors.badge.positive.fg}',
  '--card-badge-caution-bg-color': '{colors.badge.caution.bg}',
  '--card-badge-caution-fg-color': '{colors.badge.caution.fg}',
  '--card-badge-critical-bg-color': '{colors.badge.critical.bg}',
  '--card-badge-critical-fg-color': '{colors.badge.critical.fg}',

  '--card-avatar-gray-bg-color': 'light-dark({colors.palette.gray.500}, {colors.palette.gray.400})',
  '--card-avatar-blue-bg-color': 'light-dark({colors.palette.blue.500}, {colors.palette.blue.400})',
  '--card-avatar-purple-bg-color':
    'light-dark({colors.palette.purple.500}, {colors.palette.purple.400})',
  '--card-avatar-magenta-bg-color':
    'light-dark({colors.palette.magenta.500}, {colors.palette.magenta.400})',
  '--card-avatar-red-bg-color': 'light-dark({colors.palette.red.500}, {colors.palette.red.400})',
  '--card-avatar-orange-bg-color':
    'light-dark({colors.palette.orange.500}, {colors.palette.orange.400})',
  '--card-avatar-yellow-bg-color':
    'light-dark({colors.palette.yellow.500}, {colors.palette.yellow.400})',
  '--card-avatar-green-bg-color':
    'light-dark({colors.palette.green.500}, {colors.palette.green.400})',
  '--card-avatar-cyan-bg-color': 'light-dark({colors.palette.cyan.500}, {colors.palette.cyan.400})',
  '--card-avatar-gray-fg-color': 'light-dark({colors.palette.white}, {colors.palette.black})',
  '--card-avatar-blue-fg-color': 'light-dark({colors.palette.white}, {colors.palette.black})',
  '--card-avatar-purple-fg-color': 'light-dark({colors.palette.white}, {colors.palette.black})',
  '--card-avatar-magenta-fg-color': 'light-dark({colors.palette.white}, {colors.palette.black})',
  '--card-avatar-red-fg-color': 'light-dark({colors.palette.white}, {colors.palette.black})',
  '--card-avatar-orange-fg-color': 'light-dark({colors.palette.white}, {colors.palette.black})',
  '--card-avatar-yellow-fg-color': 'light-dark({colors.palette.white}, {colors.palette.black})',
  '--card-avatar-green-fg-color': 'light-dark({colors.palette.white}, {colors.palette.black})',
  '--card-avatar-cyan-fg-color': 'light-dark({colors.palette.white}, {colors.palette.black})',

  'background': 'var(--card-bg-color)',
  'color': 'var(--card-fg-color)',
  'flex': 1,
  'minWidth': 0,
  'padding': '{spacing.4}',
})

export const frame = css({
  display: 'flex',
  flexWrap: 'wrap',
})
