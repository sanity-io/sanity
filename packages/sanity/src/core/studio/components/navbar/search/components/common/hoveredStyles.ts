import {semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {type ButtonTone} from '../../../../../../../kit'

/**
 * The virtual lists mark the row the keyboard is on with `data-hovered`, as `:hover` marks the one
 * under the pointer. A kit button knows only `:hover`, so these give the bleed button the same
 * colours for `[data-hovered]`. A later style replaces the whole property of an earlier one, so
 * each condition of the button's own colours is repeated.
 */
export const hoveredBleed = stylex.create({
  default: {
    '--card-bg-color': {
      'default': semantic['--sanity-color-bleed-default-enabled-bg'],
      ':hover': semantic['--sanity-color-bleed-default-hovered-bg'],
      ':active': semantic['--sanity-color-bleed-default-pressed-bg'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-default-hovered-bg'],
    },
    '--card-fg-color': {
      'default': semantic['--sanity-color-bleed-default-enabled-fg'],
      ':hover': semantic['--sanity-color-bleed-default-hovered-fg'],
      ':active': semantic['--sanity-color-bleed-default-pressed-fg'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-default-hovered-fg'],
    },
    '--card-muted-fg-color': {
      'default': semantic['--sanity-color-bleed-default-enabled-muted-fg'],
      ':hover': semantic['--sanity-color-bleed-default-hovered-muted-fg'],
      ':active': semantic['--sanity-color-bleed-default-pressed-muted-fg'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-default-hovered-muted-fg'],
    },
    '--card-icon-color': {
      'default': semantic['--sanity-color-bleed-default-enabled-icon'],
      ':hover': semantic['--sanity-color-bleed-default-hovered-icon'],
      ':active': semantic['--sanity-color-bleed-default-pressed-icon'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-default-hovered-icon'],
    },
  },
  primary: {
    '--card-bg-color': {
      'default': semantic['--sanity-color-bleed-primary-enabled-bg'],
      ':hover': semantic['--sanity-color-bleed-primary-hovered-bg'],
      ':active': semantic['--sanity-color-bleed-primary-pressed-bg'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-primary-hovered-bg'],
    },
    '--card-fg-color': {
      'default': semantic['--sanity-color-bleed-primary-enabled-fg'],
      ':hover': semantic['--sanity-color-bleed-primary-hovered-fg'],
      ':active': semantic['--sanity-color-bleed-primary-pressed-fg'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-primary-hovered-fg'],
    },
    '--card-muted-fg-color': {
      'default': semantic['--sanity-color-bleed-primary-enabled-muted-fg'],
      ':hover': semantic['--sanity-color-bleed-primary-hovered-muted-fg'],
      ':active': semantic['--sanity-color-bleed-primary-pressed-muted-fg'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-primary-hovered-muted-fg'],
    },
    '--card-icon-color': {
      'default': semantic['--sanity-color-bleed-primary-enabled-icon'],
      ':hover': semantic['--sanity-color-bleed-primary-hovered-icon'],
      ':active': semantic['--sanity-color-bleed-primary-pressed-icon'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-primary-hovered-icon'],
    },
  },
  positive: {
    '--card-bg-color': {
      'default': semantic['--sanity-color-bleed-positive-enabled-bg'],
      ':hover': semantic['--sanity-color-bleed-positive-hovered-bg'],
      ':active': semantic['--sanity-color-bleed-positive-pressed-bg'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-positive-hovered-bg'],
    },
    '--card-fg-color': {
      'default': semantic['--sanity-color-bleed-positive-enabled-fg'],
      ':hover': semantic['--sanity-color-bleed-positive-hovered-fg'],
      ':active': semantic['--sanity-color-bleed-positive-pressed-fg'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-positive-hovered-fg'],
    },
    '--card-muted-fg-color': {
      'default': semantic['--sanity-color-bleed-positive-enabled-muted-fg'],
      ':hover': semantic['--sanity-color-bleed-positive-hovered-muted-fg'],
      ':active': semantic['--sanity-color-bleed-positive-pressed-muted-fg'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-positive-hovered-muted-fg'],
    },
    '--card-icon-color': {
      'default': semantic['--sanity-color-bleed-positive-enabled-icon'],
      ':hover': semantic['--sanity-color-bleed-positive-hovered-icon'],
      ':active': semantic['--sanity-color-bleed-positive-pressed-icon'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-positive-hovered-icon'],
    },
  },
  caution: {
    '--card-bg-color': {
      'default': semantic['--sanity-color-bleed-caution-enabled-bg'],
      ':hover': semantic['--sanity-color-bleed-caution-hovered-bg'],
      ':active': semantic['--sanity-color-bleed-caution-pressed-bg'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-caution-hovered-bg'],
    },
    '--card-fg-color': {
      'default': semantic['--sanity-color-bleed-caution-enabled-fg'],
      ':hover': semantic['--sanity-color-bleed-caution-hovered-fg'],
      ':active': semantic['--sanity-color-bleed-caution-pressed-fg'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-caution-hovered-fg'],
    },
    '--card-muted-fg-color': {
      'default': semantic['--sanity-color-bleed-caution-enabled-muted-fg'],
      ':hover': semantic['--sanity-color-bleed-caution-hovered-muted-fg'],
      ':active': semantic['--sanity-color-bleed-caution-pressed-muted-fg'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-caution-hovered-muted-fg'],
    },
    '--card-icon-color': {
      'default': semantic['--sanity-color-bleed-caution-enabled-icon'],
      ':hover': semantic['--sanity-color-bleed-caution-hovered-icon'],
      ':active': semantic['--sanity-color-bleed-caution-pressed-icon'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-caution-hovered-icon'],
    },
  },
  critical: {
    '--card-bg-color': {
      'default': semantic['--sanity-color-bleed-critical-enabled-bg'],
      ':hover': semantic['--sanity-color-bleed-critical-hovered-bg'],
      ':active': semantic['--sanity-color-bleed-critical-pressed-bg'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-critical-hovered-bg'],
    },
    '--card-fg-color': {
      'default': semantic['--sanity-color-bleed-critical-enabled-fg'],
      ':hover': semantic['--sanity-color-bleed-critical-hovered-fg'],
      ':active': semantic['--sanity-color-bleed-critical-pressed-fg'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-critical-hovered-fg'],
    },
    '--card-muted-fg-color': {
      'default': semantic['--sanity-color-bleed-critical-enabled-muted-fg'],
      ':hover': semantic['--sanity-color-bleed-critical-hovered-muted-fg'],
      ':active': semantic['--sanity-color-bleed-critical-pressed-muted-fg'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-critical-hovered-muted-fg'],
    },
    '--card-icon-color': {
      'default': semantic['--sanity-color-bleed-critical-enabled-icon'],
      ':hover': semantic['--sanity-color-bleed-critical-hovered-icon'],
      ':active': semantic['--sanity-color-bleed-critical-pressed-icon'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-critical-hovered-icon'],
    },
  },
  suggest: {
    '--card-bg-color': {
      'default': semantic['--sanity-color-bleed-suggest-enabled-bg'],
      ':hover': semantic['--sanity-color-bleed-suggest-hovered-bg'],
      ':active': semantic['--sanity-color-bleed-suggest-pressed-bg'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-suggest-hovered-bg'],
    },
    '--card-fg-color': {
      'default': semantic['--sanity-color-bleed-suggest-enabled-fg'],
      ':hover': semantic['--sanity-color-bleed-suggest-hovered-fg'],
      ':active': semantic['--sanity-color-bleed-suggest-pressed-fg'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-suggest-hovered-fg'],
    },
    '--card-muted-fg-color': {
      'default': semantic['--sanity-color-bleed-suggest-enabled-muted-fg'],
      ':hover': semantic['--sanity-color-bleed-suggest-hovered-muted-fg'],
      ':active': semantic['--sanity-color-bleed-suggest-pressed-muted-fg'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-suggest-hovered-muted-fg'],
    },
    '--card-icon-color': {
      'default': semantic['--sanity-color-bleed-suggest-enabled-icon'],
      ':hover': semantic['--sanity-color-bleed-suggest-hovered-icon'],
      ':active': semantic['--sanity-color-bleed-suggest-pressed-icon'],
      ':is([data-hovered])': semantic['--sanity-color-bleed-suggest-hovered-icon'],
    },
  },
})

/** The style that shows the keyboard row of a virtual list on a bleed button of `tone`. */
export function hoveredBleedStyle(tone: ButtonTone = 'default') {
  return hoveredBleed[tone === 'neutral' ? 'default' : tone]
}
