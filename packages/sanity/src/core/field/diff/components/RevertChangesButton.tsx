import {semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {RevertIcon} from '@sanity/icons/Revert'
import * as stylex from '@stylexjs/stylex'
import {type HTMLProps, type RefAttributes} from 'react'

import {Text} from '../../../../kit'
import {Button, type ButtonProps} from '../../../../ui-components/button/Button'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {revertChangesButtonMarker} from './RevertChangesButton.stylex'

const MARKER_CLASS_NAME = stylex.props(revertChangesButtonMarker).className

const CRITICAL = semantic['--sanity-color-solid-critical-enabled-bg']

// While the button is enabled and hovered or focused, it loses its background and border and takes
// the critical colour. The button's own colours are set per state, so a style that overrides them
// repeats the resting value as `default`: one for the resting button and one for the selected one.
const styles = stylex.create({
  // v4's button is an inline flex box that sits flush under a field. Aligned on its baseline, the
  // icon-only kit button drops about 14px below the line it is on, so it aligns to the top
  inlineFlex: {
    display: 'inline-flex',
    verticalAlign: 'top',
  },
  restColors: {
    '--card-fg-color': {
      'default': semantic['--sanity-color-bleed-default-enabled-fg'],
      ':hover': CRITICAL,
      ':focus': CRITICAL,
    },
    '--card-bg-color': {
      'default': semantic['--sanity-color-bleed-default-enabled-bg'],
      ':hover': 'transparent',
      ':focus': 'transparent',
    },
    '--card-border-color': {
      'default': semantic['--sanity-color-bleed-default-enabled-border'],
      ':hover': 'transparent',
      ':focus': 'transparent',
    },
  },
  selectedColors: {
    '--card-fg-color': {
      'default': semantic['--sanity-color-bleed-default-selected-fg'],
      ':hover': CRITICAL,
      ':focus': CRITICAL,
    },
    '--card-bg-color': {
      'default': semantic['--sanity-color-bleed-default-selected-bg'],
      ':hover': 'transparent',
      ':focus': 'transparent',
    },
    '--card-border-color': {
      'default': semantic['--sanity-color-bleed-default-selected-border'],
      ':hover': 'transparent',
      ':focus': 'transparent',
    },
  },
  label: {
    display: {
      default: 'none',
      [stylex.when.ancestor(':is(:hover, :focus):not(:disabled)', revertChangesButtonMarker)]:
        'block',
    },
  },
})

/** @internal */
export function RevertChangesButton(
  props: Omit<ButtonProps, 'tooltipProps'> &
    Omit<HTMLProps<HTMLButtonElement>, 'ref'> & {
      changeCount: number
    } & RefAttributes<HTMLButtonElement>,
) {
  const {ref, selected, changeCount, className, disabled, ...restProps} = props
  const {t} = useTranslation()

  return (
    <Button
      icon={RevertIcon}
      selected={selected}
      mode="bleed"
      ref={ref}
      tooltipProps={null}
      className={[MARKER_CLASS_NAME, className].filter(Boolean).join(' ')}
      disabled={disabled}
      xstyle={[
        styles.inlineFlex,
        !disabled && (selected ? styles.selectedColors : styles.restColors),
      ]}
      {...restProps}
    >
      <Text size={1} as="div" xstyle={styles.label}>
        {t('changes.action.revert-changes-confirm-change', {count: changeCount})}
      </Text>
    </Button>
  )
}
