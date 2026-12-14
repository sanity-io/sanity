import {Text} from '@astryxdesign/core/Text'
import * as stylex from '@stylexjs/stylex'
import {useId} from 'react'

import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {mergeStyleXProps} from '../../form/components/mergeStyleXProps'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../i18n/localeNamespaces'
import {useWorkspace} from '../../studio/workspace'
import {type VersionPresence as VersionPresenceList} from '../utils/groupPresenceByVersion'
import {type PendingDraft} from '../utils/withPendingDraft'
import {LeadingGlyph} from './VariantSet/LeadingGlyph'
import {actionMarker} from './VariantSet/markers.stylex'
import {rowStyles} from './VariantSet/rowStyles'
import {VariantSetEntry} from './VariantSet/VariantSetEntry'
import {VersionPresence} from './VariantSet/VersionPresence'

const NO_PRESENCE: VersionPresenceList = []

/**
 * The ghost row of a draft the form is about to create. In Drafts, when the open audience has no
 * draft yet, the form shows its published version and the first edit creates the draft. This row
 * stands where that draft will land, marked open, but drawn as not there yet: a dashed outline on
 * a light tint, an outline diamond for a variant, and "Not created yet". It has no checkbox and no
 * menu, since there is nothing to select, delete or compare. Its tooltip says how to create it.
 *
 * @internal
 */
export function PendingDraftEntry({draft, selectable}: {draft: PendingDraft; selectable: boolean}) {
  const {t} = useTranslation(studioLocaleNamespace)
  const tooltip = t('document-group.version.pending-draft.tooltip')
  const descriptionId = useId()
  // No diamond without Content Variants, where there are no variants to tell apart
  const isVariantDraft = useWorkspace().beta?.variants?.enabled === true && Boolean(draft.variantId)

  return (
    <Tooltip content={tooltip} placement="bottom-end">
      <VariantSetEntry
        data-testid="pending-draft-row"
        data-variant-name={draft.name}
        current
        pending
      >
        {/* An empty checkbox cell keeps the row on the same columns as the rows around it */}
        {selectable && (
          <div {...mergeStyleXProps(stylex.props(rowStyles.atom), {className: 'atom'})} />
        )}
        <VersionPresence presence={NO_PRESENCE} />
        <LeadingGlyph
          className="variant-mark"
          kind="row"
          data-testid={isVariantDraft ? 'variant-mark' : undefined}
          mark={isVariantDraft ? 'variant-empty' : undefined}
        />
        <div {...mergeStyleXProps(stylex.props(rowStyles.content), {className: 'row-content'})}>
          {/*
           * The row's tab stop, so keyboard users reach the tooltip too. The draft is already the
           * open one, so it does nothing when pressed.
           */}
          <button
            type="button"
            {...mergeStyleXProps(stylex.props(actionMarker, rowStyles.action), {
              className: 'primary-action',
            })}
            aria-current="true"
            aria-describedby={descriptionId}
          >
            {draft.name}
          </button>
          {/* The tooltip opens on hover and focus; its text is also the row's description */}
          <span id={descriptionId} hidden>
            {`${t('document-group.version.pending-draft')}. ${tooltip}`}
          </span>
          <div {...stylex.props(rowStyles.body)}>
            <div {...stylex.props(rowStyles.lines)} data-testid="version-lines">
              <div
                {...mergeStyleXProps(stylex.props(rowStyles.clip), {className: 'version-title'})}
              >
                <Text
                  as="div"
                  data-testid="version-title"
                  hasCapsize
                  hasTruncateTooltip={false}
                  maxLines={1}
                  type="label"
                >
                  {draft.name}
                </Text>
              </div>
              <div
                {...mergeStyleXProps(stylex.props(rowStyles.clip), {
                  className: 'version-secondary',
                })}
              >
                <Text
                  as="div"
                  color="secondary"
                  data-testid="version-secondary-line"
                  hasCapsize
                  hasTruncateTooltip={false}
                  maxLines={1}
                  type="supporting"
                >
                  {t('document-group.version.pending-draft')}
                </Text>
              </div>
            </div>
          </div>
        </div>
      </VariantSetEntry>
    </Tooltip>
  )
}
