import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ToggleArrowRightIcon} from '@sanity/icons/ToggleArrowRight'
import * as stylex from '@stylexjs/stylex'
import {memo, type ReactNode} from 'react'

export interface FormFieldSetLegendProps {
  collapsed: boolean
  collapsible?: boolean
  onClick?: () => void
  title: ReactNode
}

const styles = stylex.create({
  root: {
    // See: https://thatemil.com/blog/2015/01/03/reset-your-fieldset/
    display: 'table',
    padding: 0,
  },
  toggleButton: {
    'appearance': 'none',
    'backgroundColor': 'transparent',
    'backgroundImage': 'none',
    'borderRadius': primitives['--sanity-radius-2'],
    'borderWidth': 0,
    'boxShadow': {
      'default': null,
      ':focus-visible': `inset 0 0 0 ${semantic['--sanity-focus-ring-width']} var(--card-focus-ring-color, ${semantic['--sanity-color-focus-ring']})`,
    },
    'color': 'inherit',
    'display': 'flex',
    'font': 'inherit',
    'outline': 'none',
    // Stretches the hit area over the closest positioned ancestor (the fieldset header row), so
    // the whole row toggles. Interactive siblings in that row need "position: relative" to stay
    // above it.
    '::after': {
      bottom: '-10px',
      content: '""',
      left: '-10px',
      position: 'absolute',
      right: 0,
      top: '-10px',
    },
  },
  toggleIconBox: {
    height: '9px',
    marginRight: '3px',
    width: '9px',
  },
  // The icon's viewBox is padded, so at the label's 1em its triangle shrinks to a speck. Draw it at
  // the 20px icon size and pull the padding back into the 9px slot.
  toggleIcon: {
    color: 'var(--card-muted-fg-color)',
    margin: '-5.5px',
    transform: 'rotate(0) translate3d(0, 0, 0)',
    transition: 'transform 100ms',
  },
  toggleIconExpanded: {
    transform: 'rotate(90deg) translate3d(0, 0, 0)',
  },
})

export const FormFieldSetLegend = memo(function FormFieldSetLegend(props: FormFieldSetLegendProps) {
  const {collapsed, collapsible, onClick, title} = props

  const text = (
    <Text type="label" display="block" hasCapsize>
      {title}
    </Text>
  )

  if (!collapsible) {
    return <legend {...stylex.props(styles.root)}>{text}</legend>
  }

  return (
    <legend {...stylex.props(styles.root)}>
      <button type="button" onClick={onClick} {...stylex.props(styles.toggleButton)}>
        <div {...stylex.props(styles.toggleIconBox)}>
          <Icon
            icon={ToggleArrowRightIcon}
            size="md"
            xstyle={[styles.toggleIcon, !collapsed && styles.toggleIconExpanded]}
          />
        </div>

        {text}
      </button>
    </legend>
  )
})
