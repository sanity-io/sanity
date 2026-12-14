import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {
  Text,
  Flex,
  Box,
  VStack,
  type BoxProps,
  type TextProps,
  Icon,
  type IconProps,
} from '@sanity/ui'
import {type ReactNode} from 'react'

import {toneProps} from '../../../ui-components/tones/tones'
import {suffixBox} from './Alert.css'

interface AlertProps extends Omit<BoxProps, 'title' | 'tone'> {
  title: ReactNode
  status?: 'warning' | 'error'
  suffix?: ReactNode
}

const STATUS_TONES = {
  warning: 'caution',
  error: 'critical',
} as const

export function Alert(props: AlertProps) {
  const {children, status = 'warning', suffix, title, ...rest} = props

  return (
    <Box
      radius={2}
      {...toneProps(STATUS_TONES[status])}
      {...rest}
      data-ui="Alert"
      data-testid={`alert-${status}`}
    >
      <Flex padding={4}>
        <Box flexShrink={0}>
          <Icon
            size={1}
            muted
            icon={status === 'warning' ? WarningOutlineIcon : ErrorOutlineIcon}
            tone={STATUS_TONES[status] as IconProps['tone']}
            style={{margin: '-0.375rem'}}
          />
        </Box>

        <Box flexBasis="0%" flexGrow={1} marginLeft={3}>
          <VStack gap={3}>
            <Text
              size={1}
              weight="medium"
              as="div"
              trim={true}
              tone={STATUS_TONES[status] as TextProps['tone']}
            >
              {title}
            </Text>

            {children && <VStack gap={0}>{children}</VStack>}
          </VStack>
        </Box>
      </Flex>

      {suffix && <Box className={suffixBox}>{suffix}</Box>}
    </Box>
  )
}
