import {type ReleaseType} from '@sanity/client'
import {BoltIcon} from '@sanity/icons/Bolt'
import {ClockIcon} from '@sanity/icons/Clock'
import {DotIcon} from '@sanity/icons/Dot'
import SparkleIcon from '@sanity/icons/Sparkle'
import {type BadgeTone} from '@sanity/ui'
import * as stylex from '@stylexjs/stylex'
import {clsx} from 'clsx'
import {use} from 'react'
import {WorkspaceContext} from 'sanity/_singletons'
import {Flex, Icon, type IconProps as UIIconProps, type Space} from 'ui5'

import {BoltSmallIcon} from '../../components/temporary-icons/BoltSmall'
import {CircleSmallIcon} from '../../components/temporary-icons/CircleSmall'
import {CircleXsIcon} from '../../components/temporary-icons/CircleXs'
import {ClockSmallIcon} from '../../components/temporary-icons/ClockSmall'
import {RingIcon} from '../../components/temporary-icons/Ring'
import {UnknownSmallIcon} from '../../components/temporary-icons/UnknownSmall'
import {type TargetPerspective} from '../../perspective/types'
import {isAgentBundleName} from '../../store/agent/createAgentBundlesStore'
import {isPausedCardinalityOneRelease} from '../../util/releaseUtils'
import {isReleaseDocument} from '../store/types'
import {RELEASE_TYPES_TONES} from '../util/const'
import {getReleaseTone} from '../util/getReleaseTone'
import {isDraftPerspective} from '../util/util'

const styles = stylex.create({
  // Marker on ui5 `Icon` svgs. Block layout comes from ui5 (`sui-display-block`); negative margins
  // trim standalone glyphs to cap height. v4 `Button`/`Chip` wrap icons in trimmed `Text`, which
  // expects inline svgs: override ui5 block only in that subtree. A `MenuButton` trigger is the
  // same v4 button renamed `data-ui="MenuButton"`, so it is matched too: without it the icon sat
  // 1px low in the document header's release pills.
  icon: {
    display: {
      'default': null,
      ':is([data-ui="Button"] [data-ui="Text"] *, [data-ui="MenuButton"] [data-ui="Text"] *)':
        'inline',
    },
  },
})

interface IconProps {
  'data-testid': string
  'className': UIIconProps['className']
  'style': UIIconProps['style']
  'size': UIIconProps['size']
}
type IconSize = 'default' | 'small'
function renderReleaseTypeIcon(
  releaseType: ReleaseType,
  iconProps: IconProps,
  size: IconSize = 'default',
  isVariantsEnabled = false,
) {
  switch (releaseType) {
    case 'asap':
      return size === 'default' ? (
        <Icon icon={BoltIcon} {...iconProps} />
      ) : (
        <Icon icon={BoltSmallIcon} {...iconProps} />
      )
    case 'scheduled':
      return size === 'default' ? (
        <Icon icon={ClockIcon} {...iconProps} />
      ) : (
        <Icon icon={ClockSmallIcon} {...iconProps} />
      )
    case 'undecided':
      // With Variants on, a plain grey dot at both sizes: a question mark read as a missing icon.
      // With Variants off, the small size keeps main's question mark.
      if (size === 'default') return <Icon icon={DotIcon} {...iconProps} />
      return isVariantsEnabled ? (
        <Icon icon={CircleSmallIcon} {...iconProps} />
      ) : (
        <Icon icon={UnknownSmallIcon} {...iconProps} />
      )
    default:
      return size === 'default' ? (
        <Icon icon={DotIcon} {...iconProps} />
      ) : (
        <Icon icon={CircleXsIcon} {...iconProps} />
      )
  }
}

/** @internal */
type ReleaseAvatarIconProps =
  | {
      release: TargetPerspective
      tone?: never
      releaseType?: never
      size?: IconSize
      fontSize?: UIIconProps['size']
      className?: string
    }
  | {
      releaseType: ReleaseType
      tone?: never
      release?: never
      size?: IconSize
      fontSize?: UIIconProps['size']
      className?: string
    }
  | {
      /**
       * @deprecated - Prefer `release` or `releaseType`.
       */
      tone: BadgeTone
      release?: never
      releaseType?: never
      size?: IconSize
      fontSize?: UIIconProps['size']
      className?: string
    }

/** @internal */
export const ReleaseAvatarIcon = ({
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  tone,
  release,
  releaseType,
  size = 'default',
  fontSize = 1,
  className = '',
}: ReleaseAvatarIconProps) => {
  // Read the context directly rather than `useWorkspace()`: the icon also renders outside a
  // workspace (e.g. in isolated tests), where it falls back to main's icons.
  const isVariantsEnabled = Boolean(use(WorkspaceContext)?.beta?.variants?.enabled)
  const resolvedTone =
    tone ??
    (releaseType
      ? RELEASE_TYPES_TONES[releaseType]?.tone
      : release
        ? isDraftPerspective(release)
          ? // special case for draft perspective, the icon needs to be caution tone
            'caution'
          : getReleaseTone(release)
        : 'default')

  const iconProps: IconProps = {
    'data-testid': `release-avatar-${resolvedTone}`,
    'className': clsx(stylex.props(styles.icon).className, className),
    'style': {
      '--card-icon-color': `var(--card-badge-${resolvedTone}-icon-color)`,
      '--sui-icon-color': `var(--card-badge-${resolvedTone}-icon-color)`,
      'margin': fontSize === 2 ? '-0.4375rem' : '-0.375rem',
    },
    'size': fontSize,
  }
  if (isAgentBundleName(release)) return <Icon icon={SparkleIcon} {...iconProps} />

  if (releaseType) {
    return renderReleaseTypeIcon(releaseType, iconProps, size, isVariantsEnabled)
  }

  if (isReleaseDocument(release)) {
    if (isPausedCardinalityOneRelease(release)) {
      return size === 'default' ? (
        <Icon icon={ClockIcon} {...iconProps} />
      ) : (
        <Icon icon={ClockSmallIcon} {...iconProps} />
      )
    }

    return renderReleaseTypeIcon(release.metadata.releaseType, iconProps, size, isVariantsEnabled)
  }

  if (release && isDraftPerspective(release)) {
    return size === 'default' ? (
      <Icon icon={DotIcon} {...iconProps} />
    ) : (
      <Icon icon={RingIcon} {...iconProps} />
    )
  }

  return size === 'default' ? (
    <Icon icon={DotIcon} {...iconProps} />
  ) : (
    <Icon icon={CircleSmallIcon} {...iconProps} />
  )
}

/** @internal */
export function ReleaseAvatar({
  padding = 3,
  ...iconProps
}: ReleaseAvatarIconProps & {
  padding?: Space
}): React.JSX.Element {
  // A flex container blockifies the glyph even when a v4 `Text` ancestor makes it inline (see
  // `styles.icon`), so the padded box keeps the same size in both contexts.
  return (
    <Flex flexBasis="auto" flexGrow={0} flexShrink={0} padding={padding} style={{borderRadius: 3}}>
      <ReleaseAvatarIcon {...iconProps} />
    </Flex>
  )
}
