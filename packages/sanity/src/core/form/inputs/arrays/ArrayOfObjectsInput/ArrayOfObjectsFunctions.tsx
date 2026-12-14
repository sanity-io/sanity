import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {AddIcon} from '@sanity/icons/Add'
import {useTelemetry} from '@sanity/telemetry/react'
import {type ArraySchemaType} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useState} from 'react'

import {Button} from '../../../../../ui-components/button/Button'
import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {pathToString} from '../../../../field/paths/helpers'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {ObjectCreated} from '../../../studio/tree-editing/__telemetry__/nestedObjects.telemetry'
import {useEnhancedObjectDialog} from '../../../studio/tree-editing/context/enabled/useEnhancedObjectDialog'
import {type ArrayInputFunctionsProps} from '../../../types/_transitional'
import {type ObjectItem} from '../../../types/itemProps'
import {useArrayValidation} from '../common/ArrayValidationContext'
import {useInsertMenuPopover} from './InsertMenuPopover'

const styles = stylex.create({
  grid: {
    display: 'grid',
  },
  buttons: {
    display: 'grid',
    gap: primitives['--sanity-space-1'],
    gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
  },
})

/**
 * @hidden
 * @beta
 */
export function ArrayOfObjectsFunctions<
  Item extends ObjectItem,
  TSchemaType extends ArraySchemaType,
>(props: ArrayInputFunctionsProps<Item, TSchemaType>) {
  const {schemaType, readOnly, children, onValueCreate, onItemAppend, path} = props
  const {t} = useTranslation()
  const arrayValidation = useArrayValidation()
  const maxReached = arrayValidation?.maxReached ?? false
  const [gridElement, setGridElement] = useState<HTMLDivElement | null>(null)
  const [popoverToggleElement, setPopoverToggleElement] = useState<HTMLButtonElement | null>(null)

  const telemetry = useTelemetry()
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const {enabled: enhancedObjectDialogEnabled} = useEnhancedObjectDialog()

  const insertItem = useCallback(
    (itemType: any) => {
      const item = onValueCreate(itemType)

      onItemAppend(item)
    },
    [onValueCreate, onItemAppend],
  )

  const handleAddBtnClick = useCallback(() => {
    telemetry.log(ObjectCreated, {
      location: 'array_list',
      position: 'new',
      path: pathToString(path),
      origin: enhancedObjectDialogEnabled ? 'nested-object' : 'default',
    })

    insertItem(schemaType.of[0])
  }, [enhancedObjectDialogEnabled, insertItem, schemaType.of, telemetry, path])

  // If we have more than a single type candidate, we render a menu, so the button might show
  // "Add item..." instead of simply "Add item", to indicate that further choices are available.
  const addItemI18nKey =
    schemaType.of.length > 1
      ? 'inputs.array.action.add-item-select-type'
      : 'inputs.array.action.add-item'

  const insertButtonProps: React.ComponentProps<typeof Button> = {
    icon: AddIcon,
    mode: 'ghost',
    size: 'large',
    text: t(addItemI18nKey),
  }

  const insertMenu = useInsertMenuPopover({
    insertMenuProps: {
      ...props.schemaType.options?.insertMenu,
      schemaTypes: props.schemaType.of,
      onSelect: insertItem,
    },
    popoverProps: {
      placement: 'bottom',
      fallbackPlacements: ['top'],
      matchReferenceWidth: props.schemaType.options?.insertMenu?.views?.some(
        (view) => view.name === 'grid',
      ),
      referenceBoundary: gridElement,
      referenceElement: popoverToggleElement,
    },
  })

  if (schemaType.options?.disableActions?.includes('add')) {
    return null
  }

  if (readOnly) {
    return (
      <Tooltip portal content={t('inputs.array.read-only-label')}>
        <div {...stylex.props(styles.grid)}>
          <Button {...insertButtonProps} data-testid="add-read-object-button" disabled />
        </div>
      </Tooltip>
    )
  }

  if (maxReached) {
    return (
      <Tooltip portal content={t('inputs.array.action.max-reached')}>
        <div {...stylex.props(styles.grid)}>
          <Button {...insertButtonProps} data-testid="add-max-reached-object-button" disabled />
        </div>
      </Tooltip>
    )
  }

  return (
    <div ref={setGridElement} {...stylex.props(styles.buttons)}>
      {schemaType.of.length === 1 ? (
        <Button
          {...insertButtonProps}
          onClick={handleAddBtnClick}
          data-testid="add-single-object-button"
        />
      ) : (
        <>
          <Button
            {...insertButtonProps}
            data-testid="add-multiple-object-button"
            selected={insertMenu.state.open}
            onClick={() => {
              insertMenu.send({type: 'toggle'})
            }}
            ref={setPopoverToggleElement}
          />
          {insertMenu.popover}
        </>
      )}
      {children}
    </div>
  )
}
