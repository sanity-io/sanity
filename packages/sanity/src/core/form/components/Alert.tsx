import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {StudioCard, type StudioCardProps} from '../../astryx'

interface AlertProps extends Omit<StudioCardProps, 'title'> {
  title: ReactNode
  status?: 'warning' | 'error'
  suffix?: ReactNode
}

const STATUS_TONES = {
  warning: 'caution',
  error: 'critical',
} as const

const styles = stylex.create({
  iconBox: {
    flexShrink: 0,
  },
  icon: {
    color: 'var(--card-muted-fg-color)',
    margin: '-0.375rem',
  },
  body: {
    flexBasis: '0%',
    flexGrow: 1,
    marginLeft: primitives['--sanity-space-3'],
    minWidth: 0,
  },
  suffixBox: {
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: 'var(--card-border-color)',
  },
})

export function Alert(props: AlertProps) {
  const {children, status = 'warning', suffix, title, ...rest} = props

  return (
    <StudioCard
      radius={2}
      tone={STATUS_TONES[status]}
      {...rest}
      data-ui="Alert"
      data-testid={`alert-${status}`}
    >
      <HStack padding={5}>
        <div {...stylex.props(styles.iconBox)}>
          <Icon
            icon={status === 'warning' ? WarningOutlineIcon : ErrorOutlineIcon}
            size="md"
            xstyle={styles.icon}
          />
        </div>

        <div {...stylex.props(styles.body)}>
          <VStack gap={3}>
            <Text type="label" color="inherit" display="block" hasCapsize>
              {title}
            </Text>

            {children && <VStack gap={0}>{children}</VStack>}
          </VStack>
        </div>
      </HStack>

      {suffix && <div {...stylex.props(styles.suffixBox)}>{suffix}</div>}
    </StudioCard>
  )
}
