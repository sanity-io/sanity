import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {
  Box,
  Card,
  type CardProps,
  Flex,
  Icon,
  type IconProps,
  Text,
  type TextProps,
  VStack,
} from '../../../kit'

const styles = stylex.create({
  suffixBox: {
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: 'var(--card-border-color)',
  },
})

interface AlertProps extends Omit<CardProps, 'title'> {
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
    <Card
      radius={2}
      tone={STATUS_TONES[status]}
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

      {suffix && <Box xstyle={styles.suffixBox}>{suffix}</Box>}
    </Card>
  )
}
