import {useSelector} from '@xstate/react'
import {type ActorRefFromLogic} from 'xstate'

import {Button as KitButton, sx, Text} from '../../../kit'
import {Button} from '../../../ui-components/button/Button'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../i18n/localeNamespaces'
import {type deletionMachine} from '../machines/deletionMachine'
import {type selectionMachine} from '../machines/selectionMachine'
import {type variantCreationMachine} from '../machines/variantCreationMachine'
import {type DocumentGroupInventoryComponents} from '../types'
import {Header, headerStyles} from './Header'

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
    <Header>
      <div {...sx(headerStyles.atom, 'atom')}>
        {/* Always mounted, so the count is announced as it changes */}
        <div role="status" aria-live="polite" data-testid="selected-count-status">
          {selectedCount !== 0 && (
            <Text size={1} as="div" trim={true}>
              {t('document-group.selected-count', {count: selectedCount})}
            </Text>
          )}
        </div>
      </div>
      <div {...sx(headerStyles.toolbarEnd, 'toolbar-end')}>
        {/* Sizes the row: one of each kind of button below, never seen or reached */}
        <div
          aria-hidden="true"
          inert
          {...sx([headerStyles.stacked, headerStyles.toolbarSizer], 'toolbar-sizer')}
        >
          <Button text={SIZER_TEXT} />
          <KitButton
            // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
            level="tertiary"
            text={SIZER_TEXT}
          />
          <KitButton
            // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
            level="secondary"
            text={SIZER_TEXT}
          />
        </div>
        {selectedCount === 0 ? (
          <div {...sx([headerStyles.stacked, headerStyles.atom], 'atom')}>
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
          <div {...sx([headerStyles.stacked, headerStyles.atom], 'atom')}>
            <KitButton
              // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
              level="tertiary"
              text={t('document-group.clear-selection')}
              onClick={() => selectionRef.send({type: 'selection.clear'})}
            />
            {canRequestDeletion && (
              <KitButton
                // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
                level="secondary"
                tone="critical"
                text={t('document-group.delete.confirm-button.text')}
                onClick={() => deletionRef.send({type: 'delete.request'})}
              />
            )}
          </div>
        )}
      </div>
    </Header>
  )
}
