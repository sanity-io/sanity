import {HStack} from '@astryxdesign/core/HStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'
import {type HTMLProps, type ReactNode} from 'react'

import {StudioCard, type StudioCardProps} from '../../astryx'
import {Details} from './Details'

interface AlertProps extends Omit<StudioCardProps, 'title'> {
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

const styles = stylex.create({
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  content: {
    marginLeft: primitives['--sanity-space-3'],
    marginTop: primitives['--sanity-space-3'],
  },
})

export function AlertStrip(props: AlertProps & Omit<HTMLProps<HTMLDivElement>, 'ref'>) {
  const {children, status = 'warning', title, ...rest} = props

  return (
    <StudioCard radius={2} tone={STATUS_TONES[status]} {...rest} data-ui="Alert">
      <HStack padding={1}>
        {children && (
          <div {...stylex.props(styles.grow)}>
            <Details icon={STATUS_ICONS[status]} title={title} tone={STATUS_TONES[status]}>
              <div {...stylex.props(styles.content)}>{children}</div>
            </Details>
          </div>
        )}
      </HStack>
    </StudioCard>
  )
}
