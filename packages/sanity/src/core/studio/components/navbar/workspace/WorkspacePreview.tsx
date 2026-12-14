import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import * as stylex from '@stylexjs/stylex'
import {type ComponentType, isValidElement, type ReactNode, useMemo} from 'react'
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

// The icon is the workspace's own component or element, so there is no class to hand it: the box
// sizes whatever `svg` or `img` it holds, at any depth, as v4's `Media` did with `svg { … }`.
// StyleX has no descendant API (`stylex.when` styles the element that carries the style), so the
// conditions below are descendant selectors on the box: `:is(*)` adds no specificity and the
// suffix is the target. They live in the same property values as the box's own size, because a
// later style that sets `width` or `height` on its own replaces every condition of that property.
const styles = stylex.create({
  media: {
    borderRadius: {'default': '0.25rem', ':is(*) svg': 'inherit', ':is(*) img': 'inherit'},
    display: {'default': null, ':is(*) img': 'block'},
    padding: 0,
  },
  small: {
    height: {'default': 25, ':is(*) svg': '100%', ':is(*) img': '100%'},
    width: {'default': 25, ':is(*) svg': '100%', ':is(*) img': '100%'},
  },
  large: {
    height: {'default': 41, ':is(*) svg': '100%', ':is(*) img': '100%'},
    width: {'default': 41, ':is(*) svg': '100%', ':is(*) img': '100%'},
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
