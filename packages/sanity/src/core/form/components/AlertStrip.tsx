import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {Flex, Box, type BoxProps} from '@sanity/ui'
import {type ReactNode} from 'react'

import {toneProps} from '../../../ui-components/tones/tones'
import {Details} from './Details'

interface AlertProps extends Omit<BoxProps, 'title' | 'tone'> {
  title: ReactNode
  status?: 'warning' | 'error' | 'info'
}

const STATUS_TONES = {
  warning: 'caution',
  error: 'critical',
  info: 'positive',
} as const

const STATUS_ICONS = {
  warning: <WarningOutlineIcon />,
  error: <ErrorOutlineIcon />,
  info: <InfoOutlineIcon />,
}

export function AlertStrip(props: AlertProps) {
  const {children, status = 'warning', title, ...rest} = props

  return (
    <Box radius={2} {...toneProps(STATUS_TONES[status])} {...rest} data-ui="Alert">
      <Flex padding={1}>
        {children && (
          <Box flexBasis="0%" flexGrow={1}>
            <Details icon={STATUS_ICONS[status]} title={title} tone={STATUS_TONES[status]}>
              <Box marginLeft={3} marginTop={3}>
                {children}
              </Box>
            </Details>
          </Box>
        )}
      </Flex>
    </Box>
  )
}
