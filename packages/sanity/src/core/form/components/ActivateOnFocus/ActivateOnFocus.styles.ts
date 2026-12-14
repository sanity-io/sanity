import * as stylex from '@stylexjs/stylex'

import {overlayMarker} from './ActivateOnFocus.stylex'

export const activateOnFocusStyles = stylex.create({
  overlayContainer: {
    position: 'relative',
  },
  contentContainer: {
    zIndex: 13,
    opacity: {
      default: 0,
      [stylex.when.ancestor(':hover', overlayMarker)]: 1,
      [stylex.when.ancestor(':focus', overlayMarker)]: 1,
    },
    transitionProperty: 'opacity',
    transitionDuration: '300ms',
    transitionTimingFunction: 'linear',
  },
  cardContainer: {
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'var(--card-border-color)',
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    zIndex: 12,
    transitionProperty: 'opacity',
    transitionDuration: '150ms',
    transitionTimingFunction: 'ease-in-out',
    opacity: {
      default: 0,
      [stylex.when.ancestor(':hover', overlayMarker)]: 0.9,
      [stylex.when.ancestor(':focus', overlayMarker)]: 0.9,
    },
    boxSizing: 'border-box',
  },
  flexContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
})
