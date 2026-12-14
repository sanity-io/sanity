import {ToggleArrowRightIcon} from '@sanity/icons/ToggleArrowRight'
import {memo, type ReactNode} from 'react'

import {Box, Flex, Icon, Text} from '../../../../ui-kit'
import {legend, toggleButton, toggleIconBox} from './FormFieldSetLegend.css'

export interface FormFieldSetLegendProps {
  collapsed: boolean
  collapsible?: boolean
  onClick?: () => void
  title: ReactNode
}

export const FormFieldSetLegend = memo(function FormFieldSetLegend(props: FormFieldSetLegendProps) {
  const {collapsed, collapsible, onClick, title} = props

  const text = (
    <Text weight="medium" size={1} as="div" trim={true}>
      {title}
    </Text>
  )

  if (!collapsible) {
    return <legend className={legend}>{text}</legend>
  }

  return (
    <legend className={legend}>
      <Flex as="button" className={toggleButton} type="button" onClick={onClick}>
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
