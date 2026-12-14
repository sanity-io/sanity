import {Icon} from '@astryxdesign/core/Icon'
import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type ReleaseType} from '@sanity/client'
import {BoltIcon} from '@sanity/icons/Bolt'
import {ClockIcon} from '@sanity/icons/Clock'
import {DotIcon} from '@sanity/icons/Dot'
import SparkleIcon from '@sanity/icons/Sparkle'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps, use} from 'react'
import {WorkspaceContext} from 'sanity/_singletons'

import {spacePx} from '../../../ui-components/_shared/space'
import {type StateTone, themeTone} from '../../../ui-components/_shared/tones'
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

type IconXStyle = ComponentProps<typeof Icon>['xstyle']

interface IconProps {
  'data-testid': string
  'xstyle': IconXStyle
  'size': 'sm' | 'md' | 'lg'
}

// The tone colours the glyph. The negative margins trim the glyph's box to its visible size.
const styles = stylex.create({
  default: {color: `var(--release-avatar-color, ${semantic['--sanity-color-badge-default-icon']})`},
  primary: {color: `var(--release-avatar-color, ${semantic['--sanity-color-badge-primary-icon']})`},
  suggest: {color: `var(--release-avatar-color, ${semantic['--sanity-color-badge-suggest-icon']})`},
  positive: {
    color: `var(--release-avatar-color, ${semantic['--sanity-color-badge-positive-icon']})`,
  },
  caution: {color: `var(--release-avatar-color, ${semantic['--sanity-color-badge-caution-icon']})`},
  critical: {
    color: `var(--release-avatar-color, ${semantic['--sanity-color-badge-critical-icon']})`,
  },
  // A block, so that the glyph has no line box of its own to leave a gap under it. The negative
  // margins trim the glyph's box to its visible size.
  trim: {display: 'block', margin: '-0.375rem'},
  trimLarge: {display: 'block', margin: '-0.4375rem'},
  box: {
    borderRadius: 3,
    display: 'flex',
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
  },
  boxPadding: (padding: string) => ({padding}),
})

/** The glyph sizes of `fontSize` 0, 1 and 2, as the text sizes they were drawn at. */
const ICON_SIZES = ['sm', 'md', 'lg'] as const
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
      fontSize?: 0 | 1 | 2
      xstyle?: IconXStyle
    }
  | {
      releaseType: ReleaseType
      tone?: never
      release?: never
      size?: IconSize
      fontSize?: 0 | 1 | 2
      xstyle?: IconXStyle
    }
  | {
      /**
       * @deprecated - Prefer `release` or `releaseType`.
       */
      tone: StateTone
      release?: never
      releaseType?: never
      size?: IconSize
      fontSize?: 0 | 1 | 2
      xstyle?: IconXStyle
    }

/** @internal */
export const ReleaseAvatarIcon = ({
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  tone,
  release,
  releaseType,
  size = 'default',
  fontSize = 1,
  xstyle,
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
    'xstyle': [
      styles[themeTone(resolvedTone)],
      fontSize === 2 ? styles.trimLarge : styles.trim,
      xstyle,
    ],
    'size': ICON_SIZES[fontSize],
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
  /** A `@sanity/ui` 4 spacing index. */
  padding?: number
}): React.JSX.Element {
  return (
    <div {...stylex.props(styles.box, styles.boxPadding(spacePx(padding)))}>
      <ReleaseAvatarIcon {...iconProps} />
    </div>
  )
}
