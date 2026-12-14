import {semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {type ReleaseDocument} from '@sanity/client'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {EyeClosedIcon} from '@sanity/icons/EyeClosed'
import {EyeOpenIcon} from '@sanity/icons/EyeOpen'
import {LockIcon} from '@sanity/icons/Lock'
import * as stylex from '@stylexjs/stylex'
import {type MouseEvent, useCallback, useMemo, type RefAttributes} from 'react'

import {Box, Button, Flex, Icon, MenuItem, Text} from '../../../../kit'
import {MenuLeadingColumn} from '../../../../ui-components/menuLeadingColumn/MenuLeadingColumn'
import {ToneIcon} from '../../../../ui-components/toneIcon/ToneIcon'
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

/** A row the menu highlights (the pointer or keyboard), or keeps highlighted while its detail link is hovered. */
const HIGHLIGHTED_ITEM =
  ':is([data-ui="MenuItem"]:is([data-highlighted], [data-hovered], :hover) *)'

/** The selected row. */
const SELECTED_OR_PRESSED_ITEM = ':is([data-ui="MenuItem"]:is([data-selected], [data-pressed]) *)'

/** A row under the pointer, or kept highlighted while its detail link is hovered. */
const HOVERED_ITEM = ':is([data-ui="MenuItem"]:hover *, [data-ui="MenuItem"][data-hovered] *)'

/** A row the menu marks selected: the selected release, or the row under the keyboard or pointer. */
const SELECTED_ITEM = ':is([data-ui="MenuItem"]:is([data-selected], [data-highlighted]) *)'

const styles = stylex.create({
  /**
   * The lock of a scheduled release in the variants beta's menu. At rest it is muted; on the
   * selected fill the muted grey almost vanishes into the accent colour, so it takes the row's
   * text colour.
   */
  lockIcon: {
    color: {
      // A later style replaces the whole `color` of the muted one, so it repeats the muted colour
      default: 'var(--card-muted-fg-color)',
      [SELECTED_ITEM]: 'var(--card-fg-color)',
    },
  },
  /** Sits over the release's line indicator, so the icon has its own background. */
  iconWrapper: {
    position: 'relative',
    zIndex: 1,
    borderRadius: '50%',
  },
  iconWrapperExcluded: {
    opacity: 0,
  },
  /**
   * The avatar's svg takes the row's own background, so it visually sits on top of the line
   * indicator. The kit menu item colours its row from the theme's bleed tokens and sets no
   * `--card-bg-color`, so the svg names the same tokens for each state.
   */
  avatarIcon: {
    backgroundColor: {
      default: 'var(--card-bg-color)',
      [SELECTED_OR_PRESSED_ITEM]: {
        default: semantic['--sanity-color-bleed-default-selected-bg'],
        [HIGHLIGHTED_ITEM]: semantic['--sanity-color-bleed-default-hovered-bg'],
      },
      [HIGHLIGHTED_ITEM]: semantic['--sanity-color-bleed-default-hovered-bg'],
    },
  },
  /**
   * In the variants beta's menu, on the selected fill (the selected release, or the row under the
   * pointer or keyboard focus) the release icon takes the row's text colour, like the row's other
   * icons. The avatar sets its colour inline on the svg, so only `!important` beats it.
   */
  avatarIconOnSelected: {
    '--card-icon-color': {default: null, [SELECTED_ITEM]: 'var(--card-fg-color) !important'},
    '--icon-color': {default: null, [SELECTED_ITEM]: 'var(--card-fg-color) !important'},
  },
  /** The toggle takes the row's colours, so it reads as part of the row in every state. */
  toggleLayer: {
    '--card-fg-color': 'inherit',
    '--card-icon-color': 'inherit',
    'backgroundColor': 'inherit',
  },
  toggleLayerAtRest: {
    opacity: {default: 0, [HOVERED_ITEM]: 1},
  },
  toggleLayerShown: {
    opacity: 1,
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

type rangePosition = 'first' | 'within' | 'last' | undefined

export function getRangePosition(range: LayerRange, index: number): rangePosition {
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
    rangePosition: rangePosition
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
    (event: MouseEvent<HTMLElement>) => {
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
    <Flex alignItems="flex-start" gap={1}>
      {variantsEnabled ? (
        <Box
          data-excluded={isReleasePerspectiveExcluded ? '' : undefined}
          xstyle={[styles.iconWrapper, isReleasePerspectiveExcluded && styles.iconWrapperExcluded]}
          flexBasis="auto"
          flexGrow={0}
          flexShrink={0}
          data-testid="release-indicator-icon"
          // The column starts 6px from the row's edge, where the icon column of every other menu
          // row starts (the menu item's 4px padding and 2px here), and its centre is where the
          // layer line runs (`releasesMenuVariantsLayout`). It starts on the first text line: the
          // text has 8px above it
          style={{padding: '2px 2px 0'}}
        >
          <MenuLeadingColumn>
            <ReleaseAvatarIcon
              size="small"
              release={release}
              className={stylex.props(styles.avatarIcon, styles.avatarIconOnSelected).className}
            />
          </MenuLeadingColumn>
        </Box>
      ) : (
        <Box
          data-excluded={isReleasePerspectiveExcluded ? '' : undefined}
          xstyle={[styles.iconWrapper, isReleasePerspectiveExcluded && styles.iconWrapperExcluded]}
          flexBasis="auto"
          flexGrow={0}
          flexShrink={0}
          data-testid="release-indicator-icon"
          paddingX={3}
          paddingY={2}
        >
          <ReleaseAvatarIcon
            size="small"
            release={release}
            fontSize={2}
            className={stylex.props(styles.avatarIcon).className}
          />
        </Box>
      )}
      <Flex
        flexBasis="0%"
        flexGrow={1}
        paddingY={2}
        paddingRight={2}
        gap={2}
        style={{
          opacity: isReleasePerspectiveExcluded ? 0.5 : undefined,
          maxWidth: '200px',
        }}
        flexDirection="column"
      >
        <Flex gap={3} alignItems="center">
          {isReleaseDocument(release) ? (
            <ReleaseTitle
              title={release.metadata.title}
              fallback={t('release.placeholder-untitled-release')}
              textProps={{size: 1, weight: 'medium', style: {minWidth: 0}}}
            />
          ) : (
            <Text
              size={1}
              weight="medium"
              style={{minWidth: 0, color: 'inherit'}}
              as="div"
              trim={true}
            >
              {isDraftPerspective(release)
                ? t('release.navbar.drafts')
                : t('release.navbar.published')}
            </Text>
          )}
          {isReleaseDocument(release) &&
            typeof release.error !== 'undefined' &&
            release.state === 'active' && (
              <Box style={{margin: '-0.375rem'}}>
                <Icon
                  size={1}
                  data-testid="release-error-icon"
                  icon={<ToneIcon icon={ErrorOutlineIcon} tone="critical" />}
                />
              </Box>
            )}
        </Flex>
        {isReleaseDocument(release) &&
          release.metadata.releaseType === 'scheduled' &&
          (release.publishAt || release.metadata.intendedPublishAt) && (
            // Muted on hover menu items is not working properly, the text is not readable when hovered
            <Text muted size={1} as="div" trim style={{color: 'inherit'}}>
              {formatPublishDate(release)}
            </Text>
          )}
      </Flex>
      {/* With variants, centred on the row, so the lock and the layer toggle sit between the title
      and date lines */}
      <Box
        flexBasis="auto"
        flexGrow={0}
        flexShrink={0}
        style={variantsEnabled ? {alignSelf: 'center'} : undefined}
      >
        {canReleaseBeExcluded && (
          <Tooltip portal content={t('release.layer.hide')} placement="bottom">
            <Button
              as="div"
              icon={isReleasePerspectiveExcluded ? EyeClosedIcon : EyeOpenIcon}
              mode="bleed"
              onClick={handleToggleReleaseVisibility}
              padding={2}
              data-testid="release-toggle-visibility"
              xstyle={[
                styles.toggleLayer,
                isReleasePerspectiveExcluded ? styles.toggleLayerShown : styles.toggleLayerAtRest,
              ]}
            />
          </Tooltip>
        )}
        {isReleaseDocument(release) && isReleaseScheduledOrScheduling(release) && (
          <Box padding={2}>
            <Icon
              size={1}
              muted
              xstyle={variantsEnabled ? styles.lockIcon : undefined}
              data-testid="release-lock-icon"
              icon={LockIcon}
              style={{margin: '-0.375rem'}}
            />
          </Box>
        )}
      </Box>
    </Flex>
  )

  return (
    <ReleasesMenuItemIndicator
      $isDefaultPerspective={isDefaultPerspective && joinsSectionBelow}
      $first={rangePosition === 'first'}
      $last={rangePosition === 'last'}
      $inRange={Boolean(rangePosition)}
      data-detail-link-row={hasDetailLink ? '' : undefined}
      data-stack-line={rangePosition ? 'true' : undefined}
      ref={ref}
    >
      <MenuItem
        {...detailLinkMenuItemProps}
        onClick={handleOnReleaseClick}
        padding={1}
        // With a link at the row's end, the item ends its content 8px from the row's edge, where
        // the link's box ends: the link sits 8px from the row's edge, as the row sits from the
        // menu's edge, and the space the item reserves stays under the link
        paddingRight={hasDetailLink ? 2 : 1}
        pressed={active}
        selected={active}
        data-testid={`release-${releaseId}`}
        {...props.menuItemProps?.({perspective: release})}
      >
        {hasDetailLink ? renderWithDetailLinkSpace(menuItemContent) : menuItemContent}
      </MenuItem>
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
