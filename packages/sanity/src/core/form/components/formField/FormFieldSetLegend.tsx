import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {ToggleArrowRightIcon} from '@sanity/icons/ToggleArrowRight'
import * as stylex from '@stylexjs/stylex'
import {memo, type ReactNode} from 'react'

import {Box, Icon, Text} from '../../../../kit'

export interface FormFieldSetLegendProps {
  collapsed: boolean
  collapsible?: boolean
  onClick?: () => void
  title: ReactNode
}

const styles = stylex.create({
  // See: https://thatemil.com/blog/2015/01/03/reset-your-fieldset/
  legend: {
    padding: 0,
    display: 'table',
  },
  toggleButton: {
    'display': 'flex',
    'boxSizing': 'border-box',
    'appearance': 'none',
    'borderWidth': 0,
    'backgroundColor': 'transparent',
    'color': 'inherit',
    'WebkitFontSmoothing': 'inherit',
    'font': 'inherit',
    'outline': 'none',
    'borderRadius': primitives['--sanity-radius-2'],
    'boxShadow': {
      'default': null,
      ':focus-visible': `inset 0 0 0 ${semantic['--sanity-focus-ring-width']} var(--card-focus-ring-color)`,
    },
    // Stretches the hit area over the closest positioned ancestor (the fieldset header row), so
    // the whole row toggles. Interactive siblings in that row need "position: relative" to stay
    // above it.
    '::after': {
      content: '""',
      position: 'absolute',
      top: -10,
      right: 0,
      bottom: -10,
      left: -10,
    },
  },
  toggleIconBox: {
    width: 9,
    height: 9,
    marginRight: 3,
  },
  toggleIcon: {
    transition: 'transform 100ms',
  },
})

export const FormFieldSetLegend = memo(function FormFieldSetLegend(props: FormFieldSetLegendProps) {
  const {collapsed, collapsible, onClick, title} = props

  const text = (
    <Text weight="medium" size={1} as="div" trim={true}>
      {title}
    </Text>
  )

  if (!collapsible) {
    return <legend {...stylex.props(styles.legend)}>{text}</legend>
  }

  return (
    <legend {...stylex.props(styles.legend)}>
      <button type="button" onClick={onClick} {...stylex.props(styles.toggleButton)}>
        <Box xstyle={styles.toggleIconBox}>
          {/*
           * The icon's viewBox is padded, so at the label's 1em its triangle shrinks to a speck.
           * Draw it at the 21px icon size and use trim to pull the padding back into the 9px slot.
           */}
          <Icon
            muted
            size={1}
            trim
            icon={ToggleArrowRightIcon}
            xstyle={styles.toggleIcon}
            style={{transform: `rotate(${collapsed ? '0' : '90deg'}) translate3d(0, 0, 0)`}}
          />
        </Box>

        {text}
      </button>
    </legend>
  )
})
