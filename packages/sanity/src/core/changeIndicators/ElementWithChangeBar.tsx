import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, use, useMemo} from 'react'
import {ReviewChangesContext} from 'sanity/_singletons'

import {Tooltip} from '../../ui-components/tooltip/Tooltip'
import {useLayer} from '../astryx'
import {useTranslation} from '../i18n/hooks/useTranslation'

const styles = stylex.create({
  wrapper: {
    '--change-bar-offset': primitives['--sanity-space-1'],
    // The dot brightens while the pointer is over the whole wrapper, not only over the bar
    '--change-bar-dot-opacity': {
      'default': 0.5,
      '@media (hover: hover)': {'default': 0.5, ':hover': 1},
    },
    'display': 'flex',
    'position': 'relative',
    'zIndex': {
      'default': null,
      '@media (hover: hover)': {'default': null, ':hover': 10},
    },
  },
  fieldWrapper: {
    flexGrow: 1,
    minWidth: 0,
  },
  changeBar: {
    position: 'relative',
    opacity: 1,
    transition: 'opacity 100ms',
  },
  marker: {
    'position': 'absolute',
    'top': -1,
    'left': 'var(--change-bar-offset)',
    'width': 1,
    'bottom': -1,
    'backgroundColor': 'var(--card-bg-color)',
    '::after': {
      content: '""',
      display: 'block',
      position: 'absolute',
      top: 1,
      left: 0,
      width: 1,
      bottom: 1,
      backgroundColor: semantic['--sanity-color-badge-caution-dot'],
      borderRadius: '0.5px',
      opacity: 'var(--change-bar-dot-opacity)',
    },
  },
  markerFocused: {
    '::after': {
      opacity: 1,
    },
  },
  button: {
    'appearance': 'none',
    'borderWidth': 0,
    'outline': 0,
    'display': 'block',
    'padding': 0,
    'backgroundColor': 'transparent',
    'opacity': 0,
    'position': 'absolute',
    'height': '100%',
    'left': 'calc(-0.25rem + var(--change-bar-offset))',
    'width': 'calc(1rem - 1px)',
    'transition': 'opacity 250ms',
    ':focus': {
      borderWidth: 0,
      outline: 0,
    },
  },
  buttonInteractive: {
    cursor: 'pointer',
    pointerEvents: 'all',
  },
  buttonHoverEffect: {
    opacity: {
      'default': 0,
      '@media (hover: hover)': {'default': 0, ':hover': 0.2},
    },
  },
})

export function ElementWithChangeBar(props: {
  children: ReactNode
  disabled?: boolean
  hasFocus?: boolean
  isChanged?: boolean
  withHoverEffect?: boolean
  isInteractive?: boolean
}) {
  const {
    children,
    disabled,
    hasFocus,
    isChanged,
    withHoverEffect = true,
    isInteractive = true,
  } = props

  const {onOpenReviewChanges, isReviewChangesOpen} = use(ReviewChangesContext)
  const {zIndex} = useLayer()
  const {t} = useTranslation()

  const changeBar = useMemo(
    () =>
      disabled || !isChanged ? null : (
        <div {...stylex.props(styles.changeBar)} data-testid="change-bar" style={{zIndex}}>
          <div
            {...stylex.props(styles.marker, hasFocus && styles.markerFocused)}
            data-testid="change-bar__marker"
          />
          <Tooltip content={t('changes.change-bar.aria-label')} portal disabled={!isInteractive}>
            <button
              {...stylex.props(
                styles.button,
                withHoverEffect && styles.buttonHoverEffect,
                isInteractive && styles.buttonInteractive,
              )}
              aria-label={t('changes.change-bar.aria-label')}
              data-testid="change-bar__button"
              onClick={isReviewChangesOpen ? undefined : onOpenReviewChanges}
              tabIndex={-1}
              type="button"
            />
          </Tooltip>
        </div>
      ),
    [
      disabled,
      hasFocus,
      isChanged,
      isInteractive,
      isReviewChangesOpen,
      onOpenReviewChanges,
      t,
      withHoverEffect,
      zIndex,
    ],
  )

  return (
    <div
      {...stylex.props(styles.wrapper)}
      data-testid="change-bar-wrapper"
      data-change-bar-wrapper=""
      data-changed={isChanged ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      data-focused={hasFocus ? '' : undefined}
      data-review-changes-open={isReviewChangesOpen ? '' : undefined}
    >
      <div {...stylex.props(styles.fieldWrapper)} data-testid="change-bar__field-wrapper">
        {children}
      </div>
      {changeBar}
    </div>
  )
}
