import {Text} from '@astryxdesign/core/Text'
import {type ReleaseDocument} from '@sanity/client'
import * as stylex from '@stylexjs/stylex'
import {type KeyboardEvent, type MouseEventHandler, type ReactNode, type Ref, useId} from 'react'

import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {getDocumentVersionStatusTimestampKey} from '../../components/documentStatus/getDocumentVersionStatusTimestampKey'
import {mergeStyleXProps} from '../../form/components/mergeStyleXProps'
import {useCompactTimeAgo} from '../../hooks/useRelativeTime'
import {useSchema} from '../../hooks/useSchema'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../i18n/localeNamespaces'
import {useFormatRelativeLocalePublishDate} from '../../releases/hooks/useFormatRelativeLocalePublishDate'
import {type VersionInfoDocumentStub} from '../../releases/store/types'
import {getReleaseDocumentIdFromReleaseId} from '../../releases/util/getReleaseDocumentIdFromReleaseId'
import {useWorkspace} from '../../studio/workspace'
import {getVersionFromId} from '../../util/draftUtils'
import {getDocumentVersionVariantId} from '../../util/getDocumentVersionVariant'
import {type Variant} from '../machines/selectionMachine'
import {type VersionPresence as VersionPresenceList} from '../utils/groupPresenceByVersion'
import {isNeverPublishedDraft} from '../utils/isNeverPublishedDraft'
import {type ServedStatus} from '../utils/resolveServedVersion'
import {LeadingGlyph} from './VariantSet/LeadingGlyph'
import {actionMarker} from './VariantSet/markers.stylex'
import {rowStyles} from './VariantSet/rowStyles'
import {StatusBadge} from './VariantSet/StatusBadge'
import {VariantSetEntry} from './VariantSet/VariantSetEntry'
import {VersionPresence} from './VariantSet/VersionPresence'

/**
 * Shared row chrome for a document group version.
 *
 * @internal
 */
export function DocumentGroupEntry({
  variant,
  releases,
  documentVersions,
  isSelected,
  servedStatus,
  showStatusBadges = false,
  leading,
  onPrimaryAction,
  onToggleSelection,
  selectionBlockedReason,
  onContextMenu,
  primaryActionRef,
  presence,
  actions,
}: {
  variant: Variant
  releases: Map<string, ReleaseDocument>
  /**
   * Every version in the document group. The second line compares a draft row with its siblings,
   * to say when the draft's own copy has never been published.
   */
  documentVersions?: VersionInfoDocumentStub[]
  /**
   * Whether this is the version open in the form. Its row takes UI 5's strong selected state and
   * is the current item.
   */
  isSelected?: boolean
  servedStatus?: ServedStatus
  /**
   * Whether to show the Editing and Served badges. Off for the Open Beta, until the decision on
   * status labels; the open version's row is marked as the current item instead.
   */
  showStatusBadges?: boolean
  /** The selection checkbox. Omitted where versions can never be selected, as in the picker. */
  leading?: ReactNode
  /** Opens the version. Clicking the row, or Enter on it, does this; only the checkbox selects. */
  onPrimaryAction: () => void
  /** Toggles the row's selection. Space on the focused row does this, as on the checkbox itself. */
  onToggleSelection?: () => void
  /**
   * Why the row cannot be selected. Its checkbox shows it as a tooltip; the row, which is the tab
   * stop, carries it as its description so keyboard and screen reader users get it too.
   */
  selectionBlockedReason?: string
  onContextMenu?: MouseEventHandler<HTMLButtonElement>
  primaryActionRef?: Ref<HTMLButtonElement>
  /**
   * The people who have this exact version open. Omitted where presence is not shown, which
   * leaves the presence column empty.
   */
  presence?: VersionPresenceList
  /**
   * Buttons at the row's end, above its primary action. The single list shown with Content
   * Variants off has no set headers, so a scheduled row carries its own way to unschedule (pause).
   */
  actions?: ReactNode
}) {
  const {t} = useTranslation(studioLocaleNamespace)
  const {document} = variant
  const release = resolveVariantRelease(variant, releases)
  // The variant mark is drawn only with Content Variants on: without it there are no variants to tell apart
  const variantsEnabled = useWorkspace().beta?.variants?.enabled === true
  const isVariantRow = variantsEnabled && getDocumentVersionVariantId(document) !== undefined
  const descriptionId = useId()
  const servedTone = servedStatus === 'primary' ? 'positive' : 'suggest'
  const showServed = showStatusBadges && servedStatus !== undefined
  const servedDescription = showServed ? t('document-group.version.served.tooltip') : undefined
  const hasDescription = Boolean(servedDescription || selectionBlockedReason)
  const neverPublished =
    !release && documentVersions !== undefined && isNeverPublishedDraft(document, documentVersions)

  return (
    <VariantSetEntry
      data-variant-name={variant.name}
      data-selected={isSelected || undefined}
      data-served={servedStatus}
      current={isSelected}
    >
      {leading !== undefined && (
        <div {...mergeStyleXProps(stylex.props(rowStyles.atom), {className: 'atom'})}>
          {leading}
        </div>
      )}
      {/* Before the row's primary action in the tree, so a click on an avatar opens the version */}
      <VersionPresence presence={presence ?? NO_PRESENCE} />
      {/* The glyph's box is trimmed to the glyph, like an icon beside text anywhere else */}
      <LeadingGlyph
        className="variant-mark"
        kind="row"
        data-testid={isVariantRow ? 'variant-mark' : undefined}
        mark={isVariantRow ? 'variant' : undefined}
        selected={isSelected}
      />
      <div {...mergeStyleXProps(stylex.props(rowStyles.content), {className: 'row-content'})}>
        <button
          type="button"
          {...mergeStyleXProps(stylex.props(actionMarker, rowStyles.action), {
            className: 'primary-action',
          })}
          ref={primaryActionRef}
          onClick={onPrimaryAction}
          onKeyDown={
            onToggleSelection ? (event) => handleSpace(event, onToggleSelection) : undefined
          }
          onKeyUp={onToggleSelection ? preventSpaceActivation : undefined}
          aria-keyshortcuts={onToggleSelection ? 'Space' : undefined}
          // The row's tab stop, so it carries the row's current-item state
          aria-current={isSelected ? 'true' : undefined}
          aria-describedby={hasDescription ? descriptionId : undefined}
          onContextMenu={onContextMenu}
        >
          {variant.name}
        </button>
        {hasDescription && (
          // The tooltips on the Served badge and the blocked checkbox only open on pointer hover,
          // so their text is also the row's description, read when the row takes focus.
          <span id={descriptionId} hidden>
            {[servedDescription, selectionBlockedReason].filter(Boolean).join(' ')}
          </span>
        )}
        {/*
         * The text and the badges share one wrapping body, so a badge group that does not fit
         * beside the text drops to its own line under it, starting where the text starts.
         */}
        <div {...stylex.props(rowStyles.body)}>
          <div {...stylex.props(rowStyles.lines)} data-testid="version-lines">
            <div {...mergeStyleXProps(stylex.props(rowStyles.clip), {className: 'version-title'})}>
              <Text
                as="div"
                data-testid="version-title"
                hasCapsize
                hasTruncateTooltip={false}
                maxLines={1}
                type="label"
                xstyle={isSelected ? rowStyles.openTitle : undefined}
              >
                {variant.name}
              </Text>
            </div>
            <div
              {...mergeStyleXProps(stylex.props(rowStyles.clip), {className: 'version-secondary'})}
            >
              <Text
                as="div"
                color={isSelected ? 'inherit' : 'secondary'}
                data-testid="version-secondary-line"
                hasCapsize
                hasTruncateTooltip={false}
                maxLines={1}
                type="supporting"
                xstyle={isSelected ? rowStyles.openSubtitle : undefined}
              >
                {release ? (
                  <ReleaseDateLine release={release} />
                ) : (
                  <EditedLine neverPublished={neverPublished} version={document} />
                )}
              </Text>
            </div>
          </div>
          {showStatusBadges && (isSelected || showServed) && (
            // One group, in a fixed order: Editing, Served, then the rest.
            <div {...stylex.props(rowStyles.badges)} data-testid="version-badges">
              {isSelected && (
                <StatusBadge tone="primary" data-badge="editing">
                  {t('document-group-inventory.viewing-item-label')}
                </StatusBadge>
              )}
              {showServed && (
                <Tooltip content={t('document-group.version.served.tooltip')}>
                  <StatusBadge tone={servedTone} data-badge="served">
                    {servedStatus === 'primary'
                      ? t('document-group.version.served')
                      : t('document-group.version.served-instead')}
                  </StatusBadge>
                </Tooltip>
              )}
            </div>
          )}
          {actions !== undefined && (
            <div
              {...mergeStyleXProps(stylex.props(rowStyles.actions), {className: 'version-actions'})}
              data-testid="version-actions"
            >
              {actions}
            </div>
          )}
        </div>
      </div>
    </VariantSetEntry>
  )
}

const NO_PRESENCE: VersionPresenceList = []

/**
 * Space on a focused row toggles its checkbox rather than activating the row's primary action,
 * the way Space toggles a focused checkbox. Enter still opens the version.
 */
function handleSpace(event: KeyboardEvent<HTMLButtonElement>, onToggleSelection: () => void) {
  if (event.key !== ' ') return
  event.preventDefault()
  if (!event.repeat) onToggleSelection()
}

/** A button activates on Space's keyup, so that has to be stopped too. */
function preventSpaceActivation(event: KeyboardEvent<HTMLButtonElement>) {
  if (event.key === ' ') event.preventDefault()
}

/**
 * When the version's release goes out, in the words the version context menu uses for it.
 */
function ReleaseDateLine({release}: {release: ReleaseDocument}) {
  const {t} = useTranslation(studioLocaleNamespace)
  const formatPublishDate = useFormatRelativeLocalePublishDate()

  switch (release.metadata.releaseType) {
    case 'asap':
      return t('release.type.asap')
    case 'undecided':
      return t('release.type.undecided')
    default:
      // A scheduled release always has a date; the fallback only covers data that lacks one.
      return release.metadata.intendedPublishAt || release.publishAt
        ? formatPublishDate(release)
        : t('release.chip.tooltip.unknown-date')
  }
}

/**
 * When the version was last edited, in the words of the document list's versions popover:
 * "Edited 3 hr ago", or "Published 2 wk ago" for the published version. A draft whose own copy has
 * never been published says so after it: "Edited 3 hr ago · not published yet".
 */
function EditedLine({
  neverPublished,
  version,
}: {
  neverPublished: boolean
  version: VersionInfoDocumentStub
}) {
  const {t} = useTranslation(studioLocaleNamespace)
  const schema = useSchema()
  const liveEdit = Boolean(schema.get(version._type)?.liveEdit)
  const timeAgo = useCompactTimeAgo(version._updatedAt)
  const status = t(getDocumentVersionStatusTimestampKey(version, liveEdit), {date: timeAgo})

  return neverPublished ? t('document-group.version.not-published-yet', {status}) : status
}

/**
 * Resolves the release document for a version, preferring the release attached
 * when the set was computed and falling back to the active-releases map.
 *
 * @internal
 */
export function resolveVariantRelease(
  variant: Variant,
  releases: Map<string, ReleaseDocument>,
): ReleaseDocument | undefined {
  if (variant.releaseDocument) return variant.releaseDocument
  // A variant names its release in _system.release. A plain release version (the rows of the
  // single list shown with Content Variants off) names it in its bundle id, or only in its id.
  const releaseRef = variant.document._system.release?._ref
  if (releaseRef) return releases.get(releaseRef)
  const bundleId = variant.document._system.bundleId ?? getVersionFromId(variant.document._id)
  if (!bundleId || bundleId === 'drafts') return undefined
  return releases.get(getReleaseDocumentIdFromReleaseId(bundleId)) ?? releases.get(bundleId)
}
