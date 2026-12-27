import {ToggleArrowRightIcon} from '@sanity/icons/ToggleArrowRight'
import {rem, useTheme_v2 as useThemeV2} from '@sanity/ui'
import {type CSSProperties, memo, type ReactNode} from 'react'
import {Box, Flex, Icon, Text} from 'ui5'

import {
  root,
  toggleButton,
  toggleButtonFocusRingVar,
  toggleButtonRadiusVar,
  toggleIconBox,
} from './FormFieldSetLegend.css'
import {focusRingStyle} from './styles'

export interface FormFieldSetLegendProps {
  collapsed: boolean
  collapsible?: boolean
  onClick?: () => void
  title: ReactNode
}

export const FormFieldSetLegend = memo(function FormFieldSetLegend(props: FormFieldSetLegendProps) {
  const {collapsed, collapsible, onClick, title} = props
  const {color, input, radius} = useThemeV2()

  const text = (
    <Text weight="medium" size={1} as="div" trim={true}>
      {title}
    </Text>
  )

  if (!collapsible) {
    return <legend className={root}>{text}</legend>
  }

  return (
    <legend className={root}>
      <Flex
        as="button"
        className={toggleButton}
        onClick={onClick}
        style={
          {
            [toggleButtonRadiusVar]: `${rem(radius[2])}`,
            [toggleButtonFocusRingVar]: focusRingStyle({
              base: color,
              focusRing: input.text.focusRing,
            }),
          } as CSSProperties
        }
        type="button"
      >
        <Box className={toggleIconBox}>
          {/*
           * The icon's viewBox is padded, so at the label's 1em its triangle shrinks to a speck.
           * Draw it at the 21px icon size and use trim to pull the padding back into the 9px slot.
           */}
          <Icon
            muted
            size={1}
            trim
            icon={ToggleArrowRightIcon}
            style={{transform: `rotate(${collapsed ? '0' : '90deg'}) translate3d(0, 0, 0)`}}
          />
        </Box>

        {text}
      </Flex>
    </legend>
  )
})
