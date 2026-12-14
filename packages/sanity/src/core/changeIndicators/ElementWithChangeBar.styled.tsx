import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {sx} from '../../kit/sx'
import {changeBarWrapperMarker} from './ElementWithChangeBar.stylex'

const styles = stylex.create({
  changeBarWrapper: {
    '--change-bar-offset': '4px',
    'display': 'flex',
    'position': 'relative',
    'zIndex': {
      'default': null,
      '@media (hover: hover)': {
        'default': null,
        ':hover': 10,
      },
    },
  },

  changeBarMarker: {
    'position': 'absolute',
    'top': -1,
    'left': 'var(--change-bar-offset)',
    'width': 1,
    'bottom': -1,
    'backgroundColor': 'var(--card-bg-color)',
    '::after': {
      content: '""',
      display: {
        default: 'block',
        [stylex.when.ancestor(':is([data-disabled])', changeBarWrapperMarker)]: 'none',
      },
      position: 'absolute',
      top: 1,
      left: 0,
      width: 1,
      bottom: 1,
      backgroundColor: 'var(--card-badge-caution-dot-color)',
      borderRadius: '0.5px',
      opacity: {
        default: 0.5,
        [stylex.when.ancestor(':is([data-focused])', changeBarWrapperMarker)]: 1,
        // hide when field is not changed
        [stylex.when.ancestor(':not([data-changed])', changeBarWrapperMarker)]: 0,
        [stylex.when.ancestor(':hover', changeBarWrapperMarker)]: {
          'default': null,
          '@media (hover: hover)': 1,
        },
      },
      pointerEvents: {
        default: null,
        [stylex.when.ancestor(':not([data-changed])', changeBarWrapperMarker)]: 'none',
      },
    },
  },

  // While review changes is open the wrapper also sets `data-review-changes-open`: the button is
  // already invisible at rest, and its hover effect has always kept winning over that state
  changeBarButton: {
    appearance: 'none',
    borderWidth: {'default': 0, ':focus': 0},
    outlineWidth: {'default': 0, ':focus': 0},
    display: 'block',
    padding: 0,
    backgroundColor: 'transparent',
    opacity: 0,
    position: 'absolute',
    height: '100%',
    left: 'calc(-0.25rem + var(--change-bar-offset))',
    width: 'calc(1rem - 1px)',
    transitionProperty: 'opacity',
    transitionDuration: '250ms',
  },

  changeBarButtonInteractive: {
    cursor: 'pointer',
    pointerEvents: 'all',
  },

  changeBarButtonWithHoverEffect: {
    opacity: {
      'default': 0,
      '@media (hover: hover)': {
        'default': 0,
        ':hover': 0.2,
      },
    },
  },

  fieldWrapper: {
    flexGrow: 1,
    minWidth: 0,
  },

  changeBar: {
    position: 'relative',
    opacity: 1,
    transitionProperty: 'opacity',
    transitionDuration: '100ms',
  },
})

export function ChangeBarWrapper(
  props: ComponentProps<'div'> & {
    changed?: boolean
    disabled?: boolean
    hasFocus?: boolean
    isReviewChangeOpen: boolean
  },
) {
  const {changed, className, disabled, hasFocus, isReviewChangeOpen, style, ...restProps} = props

  // The marker's rules in `styles` key on these attributes, through `changeBarWrapperMarker`
  return (
    <div
      {...restProps}
      {...sx([changeBarWrapperMarker, styles.changeBarWrapper], className, style)}
      data-change-bar-wrapper=""
      data-changed={changed ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      data-focused={hasFocus ? '' : undefined}
      data-review-changes-open={isReviewChangeOpen ? '' : undefined}
    />
  )
}

export function FieldWrapper(props: ComponentProps<'div'>) {
  const {className, style, ...restProps} = props

  return <div {...restProps} {...sx(styles.fieldWrapper, className, style)} />
}

export function ChangeBar(props: ComponentProps<'div'> & {zIndex: number}) {
  const {className, style, zIndex, ...restProps} = props

  return <div {...restProps} {...sx(styles.changeBar, className, {...style, zIndex})} />
}

export function ChangeBarMarker(props: ComponentProps<'div'>) {
  const {className, style, ...restProps} = props

  return <div {...restProps} {...sx(styles.changeBarMarker, className, style)} />
}

export function ChangeBarButton(
  props: ComponentProps<'button'> & {isInteractive?: boolean; withHoverEffect?: boolean},
) {
  const {className, isInteractive, withHoverEffect, style, ...restProps} = props

  return (
    <button
      {...restProps}
      {...sx(
        [
          styles.changeBarButton,
          withHoverEffect && styles.changeBarButtonWithHoverEffect,
          isInteractive && styles.changeBarButtonInteractive,
        ],
        className,
        style,
      )}
    />
  )
}
