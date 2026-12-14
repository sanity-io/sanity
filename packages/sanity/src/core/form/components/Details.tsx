import {ToggleArrowRightIcon} from '@sanity/icons/ToggleArrowRight'
import {type ReactNode, useCallback, useEffect, useState} from 'react'

import {Box, Flex, Icon, type MarginProps, Text, type TextProps} from '../../../ui-kit'
import {header, headerButton, iconBox} from './Details.css'

interface DetailsProps extends MarginProps {
  children?: ReactNode
  open?: boolean
  icon?: ReactNode
  title?: ReactNode
  tone?: TextProps['tone']
}

export function Details(props: DetailsProps) {
  const {children, open: openProp, icon, title = 'Details', tone, ...restProps} = props
  const [open, setOpen] = useState(openProp || false)

  const handleToggle = useCallback(() => setOpen((v) => !v), [])

  // oxlint-disable-next-line react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
  useEffect(() => setOpen(openProp || false), [openProp])

  return (
    <Box {...restProps}>
      <button className={headerButton} type="button" onClick={handleToggle}>
        <Flex className={header}>
          <Flex alignItems="center">
            <Flex className={iconBox} data-open={open ? '' : undefined}>
              <Icon
                size={1}
                muted
                icon={<ToggleArrowRightIcon style={{transform: open ? 'rotate(90deg)' : 'none'}} />}
                tone={tone}
                style={{margin: '-0.375rem'}}
              />
            </Flex>
            {icon && <Box marginLeft={1}>{icon}</Box>}
            <Box flexBasis="0%" flexGrow={1} marginLeft={1}>
              <Text truncate={1} size={1} weight="medium" as="div" trim={true} tone={tone}>
                {title}
              </Text>
            </Box>
          </Flex>
        </Flex>
      </button>

      <Box hidden={!open} marginTop={3}>
        {children}
      </Box>
    </Box>
  )
}
