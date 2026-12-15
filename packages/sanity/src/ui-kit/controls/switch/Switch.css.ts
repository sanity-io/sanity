import {css} from '#styled-system/css'

export const switchRoot = css({display: 'inline-block', position: 'relative'})

export const switchInput = css({
  bottom: 0,
  height: '100%',
  left: 0,
  margin: 0,
  opacity: 0,
  outline: 'none',
  padding: 0,
  position: 'absolute',
  right: 0,
  top: 0,
  width: '100%',
  zIndex: 1,
})

/**
 * The visible switch, a sibling after the input: `--switch-*` variables follow the input's state
 * (checked, hovered, disabled, read-only) and its `::after` draws the focus ring. Selectors are
 * ordered by specificity.
 */
export const switchRepresentation = css({
  '--switch-bg-color': '{colors.input.default.enabled.border}',
  '--switch-box-shadow': 'none',
  '--switch-fg-color': '{colors.input.default.enabled.bg}',
  'borderRadius': '{radii.6}',
  'display': 'block',
  'height': '{sizes.size.switch.height}',
  'pointerEvents': 'none',
  'position': 'relative',
  'width': '{sizes.size.switch.width}',
  '&::after': {
    borderRadius: 'inherit',
    bottom: 0,
    boxShadow: 'var(--switch-box-shadow)',
    content: '""',
    display: 'block',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 1,
  },
  'input:focus-visible + &': {
    '--switch-box-shadow':
      '0 0 0 1px var(--card-bg-color), 0 0 0 calc(1px + {sizes.focus-ring.width}) {colors.focus-ring}',
  },
  'input:checked + &': {
    '--switch-bg-color': '{colors.input.default.enabled.fg}',
    '--switch-fg-color': '{colors.input.default.enabled.bg}',
  },
  '@media (hover: hover)': {
    'input:not(:disabled):hover + &': {
      '--switch-bg-color': '{colors.input.default.hovered.border}',
      '--switch-fg-color': '{colors.input.default.hovered.bg}',
    },
    'input:not(:disabled):checked:hover + &': {
      '--switch-bg-color': '{colors.input.default.enabled.fg}',
      '--switch-fg-color': '{colors.input.default.enabled.bg}',
    },
  },
  'input[data-read-only]:disabled + &': {
    '--switch-bg-color': '{colors.input.default.read-only.border}',
    '--switch-fg-color': '{colors.input.default.read-only.bg}',
  },
  'input[data-read-only]:disabled:checked + &': {
    '--switch-bg-color': '{colors.input.default.read-only.fg}',
    '--switch-fg-color': '{colors.input.default.read-only.bg}',
  },
  'input:not([data-read-only]):disabled + &&': {
    '--switch-bg-color': '{colors.input.default.disabled.border}',
    '--switch-fg-color': '{colors.input.default.disabled.bg}',
  },
})

export const switchTrack = css({
  backgroundColor: 'var(--switch-bg-color)',
  borderRadius: 'inherit',
  display: 'block',
  height: '{sizes.size.switch.height}',
  left: 0,
  pointerEvents: 'none',
  position: 'absolute',
  top: 0,
  width: '{sizes.size.switch.width}',
})

export const switchThumb = css({
  'backgroundColor': 'var(--switch-fg-color)',
  'borderRadius': '{radii.6}',
  'boxShadow': '0 1px 0 {colors.shadow.penumbra}',
  'display': 'block',
  'height': 'calc({sizes.size.switch.height} - 2 * {sizes.size.switch.padding})',
  'left': '{sizes.size.switch.padding}',
  'position': 'absolute',
  'top': '{sizes.size.switch.padding}',
  'transform': 'translate3d(0, 0, 0)',
  'transitionDuration': '{durations.base}',
  'transitionProperty': 'transform',
  'transitionTimingFunction': 'ease-out',
  'width': 'calc({sizes.size.switch.height} - 2 * {sizes.size.switch.padding})',
  'input:checked + * > &': {
    transform: 'translate3d(calc({sizes.size.switch.width} - {sizes.size.switch.height}), 0, 0)',
  },
  'input[data-indeterminate] + * > &': {
    transform:
      'translate3d(calc({sizes.size.switch.width} / 2 - ({sizes.size.switch.height} - 2 * {sizes.size.switch.padding}) / 2 - {sizes.size.switch.padding}), 0, 0)',
  },
})
