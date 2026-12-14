import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type ReleaseDocument} from '@sanity/client'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {EyeClosedIcon} from '@sanity/icons/EyeClosed'
import {EyeOpenIcon} from '@sanity/icons/EyeOpen'
import {LockIcon} from '@sanity/icons/Lock'
import * as stylex from '@stylexjs/stylex'
import {type MouseEvent, useCallback, useMemo, type RefAttributes} from 'react'

import {MenuItem, type MenuItemProps} from '../../../../ui-components/menuItem/MenuItem'
import {MenuLeadingColumn} from '../../../../ui-components/menuLeadingColumn/MenuLeadingColumn'
import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {ReleaseAvatarIcon} from '../../../releases/components/ReleaseAvatar'
import {ReleaseTitle} from '../../../releases/components/ReleaseTitle'
import {useFormatRelativeLocalePublishDate} from '../../../releases/hooks/useFormatRelativeLocalePublishDate'
import {RELEASES_INTENT} from '../../../releases/plugin'
import {isReleaseDocument} from '../../../releases/store/types'
import {LATEST, PUBLISHED} from '../../../releases/util/const'
import {getReleaseIdFromReleaseDocumentId} from '../../../releases/util/getReleaseIdFromReleaseDocumentId'
import {isDraftPerspective, isReleaseScheduledOrScheduling} from '../../../releases/util/util'
import {useWorkspace} from '../../../studio/workspace'
import {type ReleasesNavMenuItemPropsGetter} from '../../types'
import {useExcludedPerspective} from '../../useExcludedPerspective'
import {usePerspective} from '../../usePerspective'
import {useSetPerspective} from '../../useSetPerspective'
import {
  PerspectiveDetailLink,
  renderWithDetailLinkSpace,
  usePerspectiveDetailLink,
} from '../PerspectiveDetailLink'
import {ReleasesMenuItemIndicator} from './ReleasesLayerIndicator'

/** The row the pointer is over, or the keyboard is on, or that the menu marks. */
const ACTIVE_ROW = ':is(:hover, :focus, [data-hovered])'

const styles = stylex.create({
  // The release icon needs a background to visually sit on top of the line indicator: the colour
  // of the row it is in
  avatar: {
    backgroundColor: {
      default: 'var(--card-bg-color)',
      [stylex.when.ancestor(':is([data-selected], [data-pressed])')]: 'var(--_sel-bg)',
      [stylex.when.ancestor(':is(:hover, :focus)')]: 'var(--_sel-hovered-bg)',
    },
  },
  // In the variants beta's menu, on the selected fill (the selected release, or the row under the
  // pointer or keyboard focus) the release icon takes the row's text colour, like the row's other
  // icons
  avatarOnSelected: {
    '--release-avatar-color': {
      default: null,
      [stylex.when.ancestor(':is([data-selected])')]: 'currentColor',
    },
  },
  iconBox: {
    borderRadius: '50%',
    flex: 'none',
    position: 'relative',
    zIndex: 1,
  },
  iconBoxVariants: {
    // The column starts 6px from the row's edge, where the icon column of every other menu row
    // starts (the menu item's 4px padding and 2px here), and its centre is where the layer line
    // runs (`releasesMenuVariantsLayout`). It starts on the first text line: the text has 8px
    // above it
    padding: '2px 2px 0',
  },
  iconBoxClassic: {
    paddingBlock: 8,
    paddingInline: 12,
  },
  excluded: {
    opacity: 0,
  },
  texts: {
    flexBasis: '0%',
    flexGrow: 1,
    maxWidth: 200,
    paddingBlock: 8,
    paddingRight: 8,
  },
  textsExcluded: {
    opacity: 0.5,
  },
  title: {
    color: 'inherit',
    minWidth: 0,
  },
  trailing: {
    flex: 'none',
  },
  trailingCentered: {
    alignSelf: 'center',
  },
  // The layer toggle is a div in the row's button: a button cannot hold a button
  toggle: {
    alignItems: 'center',
    backgroundColor: 'inherit',
    borderRadius: 3,
    color: 'inherit',
    cursor: 'default',
    display: 'flex',
    justifyContent: 'center',
    opacity: {
      default: 0,
      [stylex.when.ancestor(ACTIVE_ROW)]: 1,
    },
    padding: 8,
  },
  toggleExcluded: {
    opacity: 1,
  },
  errorIcon: {
    color: semantic['--sanity-color-badge-critical-icon'],
    margin: '-0.375rem',
  },
  lock: {
    padding: 8,
  },
  lockIcon: {
    color: 'var(--card-muted-fg-color)',
    margin: '-0.375rem',
  },
  // On the selected fill the muted grey almost vanishes into the accent colour, so the lock takes
  // the row's text colour
  lockIconVariants: {
    color: {
      default: 'var(--card-muted-fg-color)',
      [stylex.when.ancestor(':is([data-selected])')]: 'inherit',
    },
  },
})

export interface LayerRange {
  lastIndex: number
  offsets: {
    asap: number
    scheduled: number
    undecided: number
  }
}

export type RangePosition = 'first' | 'within' | 'last' | undefined

function lastSpace(space: number | number[] | undefined, fallback: number): number {
  return (Array.isArray(space) ? space.at(-1) : space) ?? fallback
}

export function getRangePosition(range: LayerRange, index: number): RangePosition {
  const {lastIndex} = range

  if (lastIndex === 0) return undefined
  if (index === 0) return 'first'
  if (index === lastIndex) return 'last'
  if (index > 0 && index < lastIndex) return 'within'

  return undefined
}

export function ReleasesMenuItem(
  props: {
    release: ReleaseDocument | 'published' | typeof LATEST
    rangePosition: RangePosition
    menuItemProps?: ReleasesNavMenuItemPropsGetter
    /** Called when the release's detail link is followed. Without it, the release has no link. */
    onNavigateToRelease?: () => void
    /**
     * The default perspective's stack line reaches into the section below to meet the first
     * release's line. Set to `false` when another row sits between them, so the line does not
     * run into it.
     */
    joinsSectionBelow?: boolean
  } & RefAttributes<HTMLDivElement>,
) {
  const {ref, release, rangePosition, onNavigateToRelease, joinsSectionBelow = true} = props

  const {
    beta,
    document: {
      drafts: {enabled: isDraftModelEnabled},
    },
  } = useWorkspace()
  const variantsEnabled = Boolean(beta?.variants?.enabled)

  const defaultPerspective = isDraftModelEnabled ? LATEST : PUBLISHED
  const {selectedPerspective, selectedPerspectiveName} = usePerspective()
  const setPerspective = useSetPerspective()
  const {toggleExcludedPerspective, isPerspectiveExcluded} = useExcludedPerspective()
  const formatPublishDate = useFormatRelativeLocalePublishDate()
  const releaseId = isReleaseDocument(release)
    ? getReleaseIdFromReleaseDocumentId(release._id)
    : release

  const isDefaultPerspective = release === defaultPerspective

  const active = selectedPerspectiveName
    ? releaseId === selectedPerspectiveName
    : isDefaultPerspective

  const {menuItemProps: detailLinkMenuItemProps, linkProps: detailLinkProps} =
    usePerspectiveDetailLink({selected: active})

  const isReleasePerspectiveExcluded = isPerspectiveExcluded(releaseId)

  const {t} = useTranslation()

  const handleToggleReleaseVisibility = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      event.stopPropagation()
      toggleExcludedPerspective(releaseId)
    },
    [toggleExcludedPerspective, releaseId],
  )

  const handleOnReleaseClick = useCallback(
    () => setPerspective(releaseId),
    [releaseId, setPerspective],
  )

  const canReleaseBeExcluded = useMemo(() => {
    if (release === 'published') return false
    if (isDraftPerspective(release)) return isReleaseDocument(selectedPerspective)
    if (isReleaseScheduledOrScheduling(release)) return false
    return rangePosition && ['first', 'within'].includes(rangePosition)
  }, [rangePosition, release, selectedPerspective])

  const hasDetailLink = isReleaseDocument(release) && onNavigateToRelease !== undefined

  const menuItemContent = (
    <HStack align="start" gap={1}>
      {variantsEnabled ? (
        <div
          data-testid="release-indicator-icon"
          {...stylex.props(
            styles.iconBox,
            styles.iconBoxVariants,
            isReleasePerspectiveExcluded && styles.excluded,
            styles.avatarOnSelected,
          )}
        >
          <MenuLeadingColumn>
            <ReleaseAvatarIcon size="small" release={release} xstyle={styles.avatar} />
          </MenuLeadingColumn>
        </div>
      ) : (
        <div
          data-testid="release-indicator-icon"
          {...stylex.props(
            styles.iconBox,
            styles.iconBoxClassic,
            isReleasePerspectiveExcluded && styles.excluded,
          )}
        >
          <ReleaseAvatarIcon size="small" release={release} fontSize={2} xstyle={styles.avatar} />
        </div>
      )}
      <VStack gap={2} xstyle={[styles.texts, isReleasePerspectiveExcluded && styles.textsExcluded]}>
        <HStack align="center" gap={3}>
          {isReleaseDocument(release) ? (
            <ReleaseTitle
              title={release.metadata.title}
              fallback={t('release.placeholder-untitled-release')}
              textProps={{size: 1, weight: 'medium'}}
            />
          ) : (
            <Text
              as="div"
              color="inherit"
              hasCapsize
              type="supporting"
              weight="medium"
              xstyle={styles.title}
            >
              {isDraftPerspective(release)
                ? t('release.navbar.drafts')
                : t('release.navbar.published')}
            </Text>
          )}
          {isReleaseDocument(release) &&
            typeof release.error !== 'undefined' &&
            release.state === 'active' && (
              <Icon
                data-testid="release-error-icon"
                icon={ErrorOutlineIcon}
                size="md"
                xstyle={styles.errorIcon}
              />
            )}
        </HStack>
        {isReleaseDocument(release) &&
          release.metadata.releaseType === 'scheduled' &&
          (release.publishAt || release.metadata.intendedPublishAt) && (
            // Muted on hover menu items is not working properly, the text is not readable when hovered
            <Text as="div" color="inherit" hasCapsize type="supporting" xstyle={styles.title}>
              {formatPublishDate(release)}
            </Text>
          )}
      </VStack>
      {/* With variants, centred on the row, so the lock and the layer toggle sit between the title
      and date lines */}
      <div {...stylex.props(styles.trailing, variantsEnabled && styles.trailingCentered)}>
        {canReleaseBeExcluded && (
          <Tooltip portal content={t('release.layer.hide')} placement="bottom">
            <div
              data-testid="release-toggle-visibility"
              onClick={handleToggleReleaseVisibility}
              {...stylex.props(
                styles.toggle,
                isReleasePerspectiveExcluded && styles.toggleExcluded,
              )}
            >
              <Icon icon={isReleasePerspectiveExcluded ? EyeClosedIcon : EyeOpenIcon} size="md" />
            </div>
          </Tooltip>
        )}
        {isReleaseDocument(release) && isReleaseScheduledOrScheduling(release) && (
          <div {...stylex.props(styles.lock)}>
            <Icon
              data-testid="release-lock-icon"
              icon={LockIcon}
              size="md"
              xstyle={[styles.lockIcon, variantsEnabled && styles.lockIconVariants]}
            />
          </div>
        )}
      </div>
    </HStack>
  )

  // The getter is public API typed for `@sanity/ui`'s menu item, whose props the studio menu item
  // does not all take, and whose spacing may be a list for each breakpoint: the row takes the last
  // entry. Its other v4 layout props have no counterpart here and would reach the DOM, so they drop.
  const {
    padding: getterPadding,
    paddingRight: getterPaddingRight,
    paddingLeft: _paddingLeft,
    paddingTop: _paddingTop,
    paddingBottom: _paddingBottom,
    paddingX: _paddingX,
    paddingY: _paddingY,
    space: _space,
    gap: _gap,
    fontSize: _fontSize,
    radius: _radius,
    ...getterProps
  } = (props.menuItemProps?.({perspective: release}) ?? {}) as Partial<MenuItemProps> &
    Partial<
      Record<
        | 'padding'
        | 'paddingRight'
        | 'paddingLeft'
        | 'paddingTop'
        | 'paddingBottom'
        | 'paddingX'
        | 'paddingY'
        | 'space'
        | 'gap'
        | 'fontSize'
        | 'radius',
        number | number[]
      >
    >

  return (
    <ReleasesMenuItemIndicator
      isDefaultPerspective={isDefaultPerspective && joinsSectionBelow}
      first={rangePosition === 'first'}
      last={rangePosition === 'last'}
      inRange={Boolean(rangePosition)}
      data-detail-link-row={hasDetailLink ? '' : undefined}
      data-stack-line={rangePosition ? 'true' : undefined}
      ref={ref}
    >
      <MenuItem
        {...detailLinkMenuItemProps}
        onClick={handleOnReleaseClick}
        padding={lastSpace(getterPadding, 1)}
        // With a link at the row's end, the item ends its content 8px from the row's edge, where
        // the link's box ends: the link sits 8px from the row's edge, as the row sits from the
        // menu's edge, and the space the item reserves stays under the link
        paddingRight={lastSpace(getterPaddingRight, hasDetailLink ? 2 : 1)}
        className={stylex.props(stylex.defaultMarker()).className}
        pressed={active}
        selected={active}
        data-testid={`release-${releaseId}`}
        renderMenuItem={() =>
          hasDetailLink ? renderWithDetailLinkSpace(menuItemContent) : menuItemContent
        }
        {...getterProps}
      />
      {hasDetailLink && (
        <PerspectiveDetailLink
          {...detailLinkProps}
          aria-label={t('release.navbar.view-release-aria-label', {
            title: release.metadata.title || t('release.placeholder-untitled-release'),
          })}
          data-testid={`release-detail-link-${releaseId}`}
          intent={RELEASES_INTENT}
          onNavigate={onNavigateToRelease}
          padding={1}
          paddingRight={2}
          params={{id: releaseId}}
          tooltip={t('release.action.view-release')}
        />
      )}
    </ReleasesMenuItemIndicator>
  )
}
