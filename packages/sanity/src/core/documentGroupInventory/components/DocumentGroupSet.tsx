import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import * as stylex from '@stylexjs/stylex'
import {type ComponentType, type MouseEvent, type ReactNode, useId, useState} from 'react'

import {type StateTone} from '../../../ui-components/_shared/tones'
import {type StatusMarkName} from '../../../ui-components/statusMark/statusMarkGeometry'
import {mergeStyleXProps} from '../../form/components/mergeStyleXProps'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../i18n/localeNamespaces'
import {isReleaseDocument} from '../../releases/store/types'
import {getReleaseTone} from '../../releases/util/getReleaseTone'
import {isDraftPerspective, isPublishedPerspective} from '../../releases/util/util'
import {isAgentBundleName} from '../../store/agent/createAgentBundlesStore'
import {isPausedCardinalityOneRelease} from '../../util/releaseUtils'
import {type VariantSetBundle} from '../machines/documentGroupInventoryMachine'
import {type GroupSelectionState} from '../utils/selection'
import {LeadingGlyph} from './VariantSet/LeadingGlyph'
import {actionMarker} from './VariantSet/markers.stylex'
import {rowStyles} from './VariantSet/rowStyles'
import {VariantCheckbox} from './VariantSet/VariantCheckbox'
import {VariantSet, VariantSetRows} from './VariantSet/VariantSet'
import {VariantSetHeader} from './VariantSet/VariantSetHeader'

const styles = stylex.create({
  // The name and count take the room left by a header action
  text: {flex: 1, minWidth: 0},
  nameLine: {minWidth: 0},
  // The second line sits 8px under the name, as a row's second line does
  note: {marginTop: 8},
})

/**
 * A named card of document-group versions. Shared by the inventory and picker
 * so set chrome (card, header, set name) cannot drift.
 *
 * @internal
 */
export const DocumentGroupSet: ComponentType<{
  name: string
  /** How many versions the set holds. Omitted when the name already says it. */
  count?: number
  headerActions?: ReactNode
  children: ReactNode
  bundle?: VariantSetBundle
  /** The group checkbox's state, from the selectable versions in the set. */
  selectionState: GroupSelectionState
  /** Called with `true` to select every selectable version in the set, `false` to deselect them. */
  onCheckedChange: (checked: boolean) => void
  /** Why no version in the set can be selected. Shown on the group checkbox. */
  blockedReason?: string
  /**
   * The same reason in a few words, shown as the header's second line, so the reason is on screen
   * without hovering the checkbox. It also describes the header's toggle.
   */
  blockedNote?: string
  /** Whether the set's versions can never be selected, as in the picker. Omits the checkbox. */
  readOnly?: boolean
  /**
   * Whether the set has no version to select yet, as a Draft set that holds only the ghost row of a
   * draft not created yet. Its checkbox cell stays, empty, so the set lines up with the others.
   */
  nothingToSelect?: boolean
  /** Whether the selection is frozen, as it is while a deletion is in flight. */
  locked?: boolean
  /** Whether the version open in the form is in this set. A collapsed set then says so. */
  containsOpen?: boolean
}> = ({
  name,
  count,
  headerActions,
  children,
  bundle,
  selectionState,
  onCheckedChange,
  blockedReason,
  blockedNote,
  readOnly,
  nothingToSelect,
  locked,
  containsOpen,
}) => {
  const {t} = useTranslation(studioLocaleNamespace)
  // Expanded by default. The state lives for the session; the inventory remounts per document.
  const [expanded, setExpanded] = useState(true)
  const rowsId = useId()
  const nameId = useId()
  const countId = useId()
  const noteId = useId()
  const note = readOnly ? undefined : blockedNote

  return (
    <VariantSet
      data-variant-set={name}
      selectable={!readOnly}
      // A set that exists only for a ghost row is outlined as one not-yet-created whole
      ghost={nothingToSelect}
    >
      <VariantSetHeader
        collapsed={!expanded}
        openInside={!expanded && containsOpen}
        pending={nothingToSelect}
      >
        {/* The toggle covers the header; the checkbox and header actions sit above it */}
        <button
          type="button"
          {...mergeStyleXProps(stylex.props(actionMarker, rowStyles.action, rowStyles.toggle), {
            className: 'group-toggle',
          })}
          aria-expanded={expanded}
          aria-controls={rowsId}
          aria-labelledby={typeof count === 'number' ? `${nameId} ${countId}` : nameId}
          aria-describedby={note ? noteId : undefined}
          onClick={() => setExpanded((current) => !current)}
        />
        {!readOnly && nothingToSelect && (
          <div {...mergeStyleXProps(stylex.props(rowStyles.atom), {className: 'atom'})} />
        )}
        {!readOnly && !nothingToSelect && (
          // The checkbox never toggles the group
          <div
            {...mergeStyleXProps(stylex.props(rowStyles.atom), {className: 'atom'})}
            onClick={stopPropagation}
          >
            <VariantCheckbox
              label={t('document-group.select-group', {name})}
              checked={selectionState === 'checked'}
              indeterminate={selectionState === 'indeterminate'}
              locked={locked}
              blockedReason={blockedReason}
              onChange={(checked) => onCheckedChange(checked)}
            />
          </div>
        )}
        <LeadingGlyph
          className="variant-set-icon"
          kind="set"
          data-testid="variant-set-icon"
          {...(bundle ? bundleMark(bundle) : {})}
        />
        <div
          {...mergeStyleXProps(
            stylex.props(rowStyles.setText, headerActions ? rowStyles.setTextWithActions : null),
            {className: 'variant-set-text'},
          )}
        >
          {/* The name and count, then any header action on the same line, at the end */}
          <HStack align="center" gap={2}>
            <div {...stylex.props(styles.text)}>
              {/* Read once, as the toggle's name */}
              <HStack align="center" aria-hidden gap={2} xstyle={styles.nameLine}>
                {/* A long name ends in an ellipsis, like a row's; the count stays whole */}
                <div
                  {...mergeStyleXProps(stylex.props(rowStyles.clip), {className: 'version-title'})}
                >
                  <Text
                    as="div"
                    data-testid="variant-set-name"
                    hasCapsize
                    hasTruncateTooltip={false}
                    id={nameId}
                    maxLines={1}
                    type="label"
                  >
                    {name}
                  </Text>
                </div>
                {typeof count === 'number' && (
                  <Text
                    as="div"
                    color="secondary"
                    data-testid="variant-set-count"
                    hasCapsize
                    id={countId}
                    type="supporting"
                  >
                    {count}
                  </Text>
                )}
              </HStack>
              {note && (
                <Text
                  as="div"
                  color="secondary"
                  data-testid="variant-set-blocked-note"
                  id={noteId}
                  type="supporting"
                  xstyle={styles.note}
                >
                  {note}
                </Text>
              )}
            </div>
            {headerActions && (
              <div
                {...mergeStyleXProps(stylex.props(rowStyles.headerActions), {
                  className: 'header-actions',
                })}
              >
                {headerActions}
              </div>
            )}
          </HStack>
        </div>
      </VariantSetHeader>
      <VariantSetRows id={rowsId} hidden={!expanded}>
        {children}
      </VariantSetRows>
    </VariantSet>
  )
}

function stopPropagation(event: MouseEvent) {
  event.stopPropagation()
}

/**
 * A set's status mark: Published is a disc, Draft a ring, a release its type's pictogram (a
 * paused release the clock), an agent bundle the sparkle. A release keeps the tone it has
 * elsewhere, so an archived or paused one does not take its type's tone.
 */
function bundleMark(bundle: VariantSetBundle): {mark: StatusMarkName; tone?: StateTone} {
  if (bundle.type === 'agent') return {mark: 'agent'}
  const {perspective} = bundle
  if (isReleaseDocument(perspective)) {
    return {
      mark: isPausedCardinalityOneRelease(perspective)
        ? 'scheduled'
        : perspective.metadata.releaseType,
      tone: getReleaseTone(perspective),
    }
  }
  if (isPublishedPerspective(perspective)) return {mark: 'published'}
  if (isDraftPerspective(perspective)) return {mark: 'draft'}
  if (isAgentBundleName(perspective)) return {mark: 'agent'}
  return {mark: 'undecided', tone: getReleaseTone(perspective)}
}
