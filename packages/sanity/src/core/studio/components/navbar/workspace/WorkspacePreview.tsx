import {HStack} from '@astryxdesign/core/HStack'
import {Icon, type IconProps} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import * as stylex from '@stylexjs/stylex'
import {type ComponentType, isValidElement, type ReactNode, useMemo} from 'react'
import {isValidElementType} from 'react-is'

import {layoutStyles} from '../layoutStyles'
import {type WorkspaceLoginStatus} from './hooks/useWorkspaceLoginStatus'

export const STATE_TITLES = {
  'loading': 'Checking…',
  'logged-in': '',
  'logged-out': 'Signed out',
  'unknown': '',
}

type PreviewIconSize = 'small' | 'large'

const styles = stylex.create({
  // An icon is sized by its own `1em` box, so the font size is what scales it
  media: {
    alignItems: 'stretch',
    borderRadius: '0.25rem',
    boxSizing: 'border-box',
    display: 'flex',
    flex: 'none',
    justifyContent: 'stretch',
    overflow: 'hidden',
    padding: 0,
  },
  small: {
    fontSize: '25px',
    height: '25px',
    width: '25px',
  },
  large: {
    fontSize: '41px',
    height: '41px',
    width: '41px',
  },
  preview: {
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
  },
  texts: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  state: {
    paddingInlineStart: primitives['--sanity-space-1'],
  },
  trailing: {
    paddingInlineEnd: primitives['--sanity-space-2'],
    paddingInlineStart: primitives['--sanity-space-3'],
  },
})

export const WorkspacePreviewIcon = ({
  icon,
  size = 'small',
}: {
  icon: ComponentType | ReactNode
  size: PreviewIconSize
}) => {
  const iconComponent = useMemo(() => createIcon(icon), [icon])

  return <div {...stylex.props(styles.media, styles[size])}>{iconComponent}</div>
}

const createIcon = (iconSource: ComponentType | ReactNode) => {
  if (isValidElementType(iconSource)) {
    const Component = iconSource
    return <Component />
  }
  if (isValidElement(iconSource)) return iconSource
  return undefined
}

export interface WorkspacePreviewProps {
  icon?: ComponentType | ReactNode
  iconRight?: IconProps['icon']
  selected?: boolean
  state?: WorkspaceLoginStatus
  subtitle?: string
  title: string
}

export function WorkspacePreview(props: WorkspacePreviewProps) {
  const {state, subtitle, selected, title, icon, iconRight} = props

  return (
    <HStack align="center" gap={3} xstyle={[layoutStyles.shrinkable, styles.preview]}>
      <WorkspacePreviewIcon icon={icon} size="small" />

      <VStack gap={2} xstyle={[layoutStyles.shrinkable, styles.texts]}>
        <Text as="div" hasCapsize hasTruncateTooltip={false} maxLines={1} type="label">
          {title}
        </Text>

        {subtitle && (
          <Text as="div" hasCapsize hasTruncateTooltip={false} maxLines={1} type="supporting">
            {subtitle}
          </Text>
        )}
      </VStack>

      {state && STATE_TITLES[state] && (
        <div {...stylex.props(layoutStyles.shrinkable, styles.state)}>
          <Text as="div" hasCapsize hasTruncateTooltip={false} maxLines={1} type="supporting">
            {STATE_TITLES[state]}
          </Text>
        </div>
      )}

      {(selected || iconRight) && (
        <HStack align="center" gap={5} xstyle={[layoutStyles.shrinkable, styles.trailing]}>
          {selected && <Icon icon={CheckmarkIcon} />}
          {iconRight && <Icon color="secondary" icon={iconRight} />}
        </HStack>
      )}
    </HStack>
  )
}
