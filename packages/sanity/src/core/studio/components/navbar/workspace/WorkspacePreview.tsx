import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import * as stylex from '@stylexjs/stylex'
import {cloneElement, type ComponentType, isValidElement, type ReactNode, useMemo} from 'react'
import {isValidElementType} from 'react-is'

import {Box, Flex, Icon, Text, type IconProps} from '../../../../../kit'
import {type WorkspaceLoginStatus} from './hooks/useWorkspaceLoginStatus'

export const STATE_TITLES = {
  'loading': 'Checking…',
  'logged-in': '',
  'logged-out': 'Signed out',
  'unknown': '',
}

type PreviewIconSize = 'small' | 'large'

const styles = stylex.create({
  media: {
    borderRadius: '0.25rem',
    padding: 0,
  },
  small: {
    height: 25,
    width: 25,
  },
  large: {
    height: 41,
    width: 41,
  },
  svg: {
    borderRadius: 'inherit',
    height: '100%',
    width: '100%',
  },
})

const svgClassName = stylex.props(styles.svg).className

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

// The icon is the workspace's own component or element, so an `svg` descendant selector can't
// reach it: it gets the class that fills the box instead.
const createIcon = (iconSource: ComponentType | ReactNode) => {
  if (isValidElementType(iconSource)) {
    const Component = iconSource as ComponentType<{className?: string}>
    return <Component className={svgClassName} />
  }
  if (isValidElement<{className?: string}>(iconSource)) {
    if (typeof iconSource.type === 'string' && iconSource.type !== 'svg') return iconSource
    return cloneElement(iconSource, {
      className: [iconSource.props.className, svgClassName].filter(Boolean).join(' '),
    })
  }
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
    <Flex alignItems="center" flexBasis="auto" flexGrow={0} flexShrink={0} gap={3}>
      <WorkspacePreviewIcon icon={icon} size="small" />

      <Flex flexBasis="0%" flexGrow={1} gap={2} flexDirection="column">
        <Text size={1} truncate={1} weight="medium" as="div" trim={true}>
          {title}
        </Text>

        {subtitle && (
          <Text muted size={1} truncate={1} as="div" trim={true}>
            {subtitle}
          </Text>
        )}
      </Flex>

      {state && STATE_TITLES[state] && (
        <Box paddingLeft={1}>
          <Text size={1} muted truncate={1} as="div" trim={true}>
            {STATE_TITLES[state]}
          </Text>
        </Box>
      )}

      {(selected || iconRight) && (
        <Flex alignItems="center" gap={4} paddingLeft={3} paddingRight={2}>
          {selected && <Icon icon={CheckmarkIcon} style={{margin: '-0.4375rem'}} />}
          {iconRight && <Icon muted icon={iconRight} style={{margin: '-0.4375rem'}} />}
        </Flex>
      )}
    </Flex>
  )
}
