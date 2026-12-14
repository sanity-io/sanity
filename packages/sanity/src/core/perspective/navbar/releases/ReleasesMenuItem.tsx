import {type ReleaseDocument} from '@sanity/client'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {EyeClosedIcon} from '@sanity/icons/EyeClosed'
import {EyeOpenIcon} from '@sanity/icons/EyeOpen'
import {LockIcon} from '@sanity/icons/Lock'
// oxlint-disable-next-line no-restricted-imports -- custom use for Button not supported by ui-components
import {Button} from '@sanity/ui'
import {type MouseEvent, useCallback, useMemo, type RefAttributes} from 'react'
import {css, styled} from 'styled-components'
import {Text, Box, Flex, Icon} from 'ui5'

import {MenuItem, type MenuItemProps} from '../../../../ui-components/menuItem/MenuItem'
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
import {releasesMenuLockIcon} from './ReleasesMenu.css'

export interface LayerRange {
  lastIndex: number
  offsets: {
    asap: number
    scheduled: number
    undecided: number
  }
}

const ToggleLayerButton = styled(Button)<{$visible: boolean}>(
  ({$visible}) => css`
    --card-fg-color: inherit;
    --card-icon-color: inherit;

    background-color: inherit;
    opacity: ${$visible ? 0 : 1};

    @media (hover: hover) {
      &:not([data-disabled='true']):hover {
        --card-fg-color: inherit;
        --card-icon-color: inherit;
      }
    }

    [data-ui='MenuItem']:hover &,
    [data-ui='MenuItem'][data-hovered] & {
      opacity: 1;
    }
  `,
)

type rangePosition = 'first' | 'within' | 'last' | undefined
const IconWrapperBox = styled(Box)<{$isExcluded: boolean; $variantsLayout: boolean}>(
  ({$isExcluded, $variantsLayout}) => css`
    position: relative;
    z-index: 1;
    border-radius: 50%;
    /* background-color: var(--card-background-color);  */
    opacity: ${$isExcluded ? 0 : 1};
    // The icon needs a white background to visually sit on top of the line indicator
    & svg {
      background-color: var(--card-bg-color);
    }
    /* In the variants beta's menu, on the selected fill (the selected release, or the row under
       the pointer or keyboard focus) the release icon takes the row's text colour, like the row's
       other icons. The avatar sets its colour inline on the svg, so only !important beats it. */
    ${
      $variantsLayout &&
      css`
        [data-ui='MenuItem'][data-selected] & svg {
          --card-icon-color: var(--card-fg-color) !important;
          --icon-color: var(--card-fg-color) !important;
        }
      `
    }
  `,
)

function lastSpace(space: number | number[] | undefined, fallback: number): number {
  return (Array.isArray(space) ? space.at(-1) : space) ?? fallback
}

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
    <Flex alignItems="flex-start" gap={1}>
      {variantsEnabled ? (
        <IconWrapperBox
          $isExcluded={isReleasePerspectiveExcluded}
          $variantsLayout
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
            <ReleaseAvatarIcon size="small" release={release} />
          </MenuLeadingColumn>
        </IconWrapperBox>
      ) : (
        <IconWrapperBox
          $isExcluded={isReleasePerspectiveExcluded}
          $variantsLayout={false}
          flexBasis="auto"
          flexGrow={0}
          flexShrink={0}
          data-testid="release-indicator-icon"
          paddingX={3}
          paddingY={2}
        >
          <ReleaseAvatarIcon size="small" release={release} fontSize={2} />
        </IconWrapperBox>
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
            <ToggleLayerButton
              $visible={!isReleasePerspectiveExcluded}
              forwardedAs="div"
              icon={isReleasePerspectiveExcluded ? EyeClosedIcon : EyeOpenIcon}
              mode="bleed"
              onClick={handleToggleReleaseVisibility}
              padding={2}
              data-testid="release-toggle-visibility"
            />
          </Tooltip>
        )}
        {isReleaseDocument(release) && isReleaseScheduledOrScheduling(release) && (
          <Box className={variantsEnabled ? releasesMenuLockIcon : undefined} padding={2}>
            <Icon
              size={1}
              muted
              data-testid="release-lock-icon"
              icon={LockIcon}
              style={{margin: '-0.375rem'}}
            />
          </Box>
        )}
      </Box>
    </Flex>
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
        padding={lastSpace(getterPadding, 1)}
        // With a link at the row's end, the item ends its content 8px from the row's edge, where
        // the link's box ends: the link sits 8px from the row's edge, as the row sits from the
        // menu's edge, and the space the item reserves stays under the link
        paddingRight={lastSpace(getterPaddingRight, hasDetailLink ? 2 : 1)}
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
