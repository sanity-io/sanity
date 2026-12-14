import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {useSelector} from '@xstate/react'
import {type ActorRefFromLogic} from 'xstate'

import {Button} from '../../../ui-components/button/Button'
import {mergeStyleXProps} from '../../form/components/mergeStyleXProps'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../i18n/localeNamespaces'
import {type deletionMachine} from '../machines/deletionMachine'
import {type selectionMachine} from '../machines/selectionMachine'
import {type variantCreationMachine} from '../machines/variantCreationMachine'
import {type DocumentGroupInventoryComponents} from '../types'

const styles = stylex.create({
  header: {
    flex: 'none',
    minInlineSize: 0,
    paddingInline: primitives['--sanity-space-4'],
    paddingBlockStart: primitives['--sanity-space-4'],
    paddingBlockEnd: `calc(${primitives['--sanity-space-5']} * 0.5)`,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: primitives['--sanity-space-2'],
  },
  atom: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: primitives['--sanity-space-2'],
  },
  // Both toolbar modes (create version / selection) are the same height, so the list below does
  // not shift when selection mode toggles. The end of the row stacks its actions on a hidden
  // sizer that holds one of each kind of button the modes use, so the row is as tall as the
  // taller of them in either mode.
  toolbarEnd: {
    display: 'grid',
    justifyItems: 'end',
    alignItems: 'center',
  },
  toolbarEndChild: {
    gridArea: '1 / 1',
  },
  toolbarSizer: {
    display: 'flex',
    inlineSize: 0,
    overflow: 'hidden',
    visibility: 'hidden',
  },
})

/**
 * The inventory's header, holding the actions that apply to the document group
 * as a whole. Each action is offered only while its machine accepts it.
 *
 * While at least one version is checked, the header row becomes the action bar:
 * "N selected" as the status on the left, then Clear and Delete on the right.
 */
/** A button label that takes a line's height and no visible width. */
const SIZER_TEXT = '\u00A0'

export function InventoryHeader({
  selectionRef,
  deletionRef,
  variantCreationRef,
  components,
  createVariantSecondary = false,
}: {
  selectionRef: ActorRefFromLogic<typeof selectionMachine>
  deletionRef: ActorRefFromLogic<typeof deletionMachine>
  variantCreationRef: ActorRefFromLogic<typeof variantCreationMachine>
  /** Absent in read-only mode, where the consumer supplies no pane-coupled components. */
  components: DocumentGroupInventoryComponents | undefined
  /**
   * Another action in the view is its one filled button (the document banner's Add to release),
   * so Create variant steps down to a secondary button. Otherwise Create variant is the filled one.
   */
  createVariantSecondary?: boolean
}) {
  const {t} = useTranslation(studioLocaleNamespace)
  const selectedCount = useSelector(selectionRef, ({context}) => context.selectedIds.size)

  const canRequestDeletion = useSelector(deletionRef, (machine) =>
    machine.can({type: 'delete.request'}),
  )

  const canCreateVariant = useSelector(variantCreationRef, (machine) =>
    machine.can({type: 'createVariant.request'}),
  )

  return (
    <div {...stylex.props(styles.header)}>
      <div {...mergeStyleXProps(stylex.props(styles.atom), {className: 'atom'})}>
        {/* Always mounted, so the count is announced as it changes */}
        <div role="status" aria-live="polite" data-testid="selected-count-status">
          {selectedCount !== 0 && (
            <Text as="div" hasCapsize type="supporting">
              {t('document-group.selected-count', {count: selectedCount})}
            </Text>
          )}
        </div>
      </div>
      <div {...mergeStyleXProps(stylex.props(styles.toolbarEnd), {className: 'toolbar-end'})}>
        {/* Sizes the row: one of each kind of button below, never seen or reached */}
        <div
          {...mergeStyleXProps(stylex.props(styles.toolbarEndChild, styles.toolbarSizer), {
            className: 'toolbar-sizer',
          })}
          aria-hidden="true"
          inert
        >
          <Button text={SIZER_TEXT} />
          <Button mode="bleed" text={SIZER_TEXT} />
          <Button mode="ghost" text={SIZER_TEXT} />
        </div>
        {selectedCount === 0 ? (
          <div
            {...mergeStyleXProps(stylex.props(styles.toolbarEndChild, styles.atom), {
              className: 'atom',
            })}
          >
            {components && <components.CompareVersionsAction />}
            {canCreateVariant && (
              <Button
                // One filled button per view: filled, unless the banner's Add to release is the
                // filled one, when Create variant is a secondary (ghost) button.
                mode={createVariantSecondary ? 'ghost' : 'default'}
                text={t('document-group.create-variant')}
                onClick={() => variantCreationRef.send({type: 'createVariant.request'})}
              />
            )}
          </div>
        ) : (
          // Clear, then Delete at the far right, in visual and keyboard order. Delete is outlined: the
          // filled critical button belongs to the confirmation dialog, the step that deletes.
          <div
            {...mergeStyleXProps(stylex.props(styles.toolbarEndChild, styles.atom), {
              className: 'atom',
            })}
          >
            <Button
              mode="bleed"
              text={t('document-group.clear-selection')}
              onClick={() => selectionRef.send({type: 'selection.clear'})}
            />
            {canRequestDeletion && (
              <Button
                mode="ghost"
                tone="critical"
                text={t('document-group.delete.confirm-button.text')}
                onClick={() => deletionRef.send({type: 'delete.request'})}
              />
            )}
          </div>
        )}
      </div>
    </div>
  )
}
