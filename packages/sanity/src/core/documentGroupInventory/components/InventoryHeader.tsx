import {useSelector} from '@xstate/react'
import {Text, Button as Ui5Button} from 'ui5'
import {type ActorRefFromLogic} from 'xstate'

import {Button} from '../../../ui-components/button/Button'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../i18n/localeNamespaces'
import {type deletionMachine} from '../machines/deletionMachine'
import {type selectionMachine} from '../machines/selectionMachine'
import {type variantCreationMachine} from '../machines/variantCreationMachine'
import {type DocumentGroupInventoryComponents} from '../types'
import {Header} from './Header'

/**
 * The inventory's header, holding the actions that apply to the document group
 * as a whole. Each action is offered only while its machine accepts it.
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
      <div className="atom">
        {selectedCount !== 0 && (
          <Text size={1} as="div" trim={true}>
            {t('document-group.selected-count', {count: selectedCount})}
          </Text>
        )}
        {canRequestDeletion && (
          <Ui5Button
            // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
            level="tertiary"
            tone="critical"
            text={t('document-group.delete.confirm-button.text')}
            onClick={() => deletionRef.send({type: 'delete.request'})}
          />
        )}
      </div>
      <div className="toolbar-end">
        {/* Sizes the row: one of each kind of button below, never seen or reached */}
        <div className="toolbar-sizer" aria-hidden="true" inert>
          <Button text={SIZER_TEXT} />
          <Ui5Button
            // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
            level="tertiary"
            text={SIZER_TEXT}
          />
        </div>
        {selectedCount === 0 ? (
          <div className="atom">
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
          <div className="atom">
            <Ui5Button
              // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
              level="tertiary"
              text={t('document-group.deselect-all')}
              onClick={() => selectionRef.send({type: 'selection.clear'})}
            />
          </div>
        )}
      </div>
    </Header>
  )
}
