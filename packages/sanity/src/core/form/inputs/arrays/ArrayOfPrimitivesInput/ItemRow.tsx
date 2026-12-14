import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {AddDocumentIcon} from '@sanity/icons/AddDocument'
import {CopyIcon} from '@sanity/icons/Copy'
import {InsertAboveIcon} from '@sanity/icons/InsertAbove'
import {InsertBelowIcon} from '@sanity/icons/InsertBelow'
import {TrashIcon} from '@sanity/icons/Trash'
import {type SchemaType} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useMemo, type RefAttributes} from 'react'

import {Menu} from '../../../../../ui-components/menu/Menu'
import {MenuButton} from '../../../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../../../ui-components/menuItem/MenuItem'
import {ContextMenuButton} from '../../../../components/contextMenuButton/ContextMenuButton'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {FieldPresence} from '../../../../presence/FieldPresence'
import {FormFieldValidationStatus} from '../../../components/formField/FormFieldValidationStatus'
import {type PrimitiveItemProps} from '../../../types/itemProps'
import {InsertMenuGroup} from '../ArrayOfObjectsInput/InsertMenuGroups'
import {useArrayValidation} from '../common/ArrayValidationContext'
import {CellLayout} from '../layouts/CellLayout'
import {RowLayout} from '../layouts/RowLayout'
import {getEmptyValue} from './getEmptyValue'

export type DefaultItemProps = Omit<PrimitiveItemProps, 'renderDefault'> & {
  insertableTypes: SchemaType[]
  sortable: boolean
}

const styles = stylex.create({
  validation: {
    paddingBlock: primitives['--sanity-space-3'],
    paddingInline: primitives['--sanity-space-1'],
  },
  cell: {
    padding: primitives['--sanity-space-2'],
  },
  row: {
    display: 'flex',
    minWidth: 0,
  },
  rowEnd: {
    alignItems: 'flex-end',
  },
  rowCenter: {
    alignItems: 'center',
  },
  inner: {
    display: 'flex',
    alignItems: 'flex-end',
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  content: {
    flexBasis: '0%',
    flexGrow: 1,
    marginInlineEnd: primitives['--sanity-space-2'],
    minWidth: 0,
  },
})

const MENU_BUTTON_POPOVER_PROPS = {portal: true, tone: 'default'} as const
const EMPTY_ARRAY: never[] = []

export function ItemRow(props: DefaultItemProps & RefAttributes<HTMLDivElement>) {
  const {
    ref,
    sortable,
    value,
    insertableTypes,
    onInsert,
    onCopy,
    onRemove,
    readOnly,
    inputId,
    parentSchemaType,
    validation,
    children,
    presence,
    schemaType,
  } = props

  const hasError = validation.filter((item) => item.level === 'error').length > 0
  const hasWarning = validation.filter((item) => item.level === 'warning').length > 0

  const handleInsert = useCallback(
    (pos: 'before' | 'after', insertType: SchemaType) => {
      onInsert({position: pos, items: [getEmptyValue(insertType)]})
    },
    [onInsert],
  )

  const handleDuplicate = useCallback(() => {
    if (value) onInsert({position: 'after', items: [value]})
  }, [onInsert, value])

  const handleCopy = useCallback(() => {
    onCopy({
      items: [value],
    })
  }, [onCopy, value])

  const tone = useMemo(() => {
    if (hasError) {
      return 'critical'
    }
    if (hasWarning) {
      return 'caution'
    }

    return undefined
  }, [hasError, hasWarning])

  const {t} = useTranslation()

  const arrayValidation = useArrayValidation()
  const maxReached = arrayValidation?.maxReached
  const maxReachedReason = arrayValidation?.maxReachedReason
  const disableActions = parentSchemaType.options?.disableActions || EMPTY_ARRAY

  const menuItems = useMemo(
    () =>
      [
        !disableActions.includes('remove') && (
          <MenuItem
            key="remove"
            text={t('inputs.array.action.remove')}
            tone="critical"
            icon={TrashIcon}
            onClick={onRemove}
          />
        ),
        !disableActions.includes('copy') && (
          <MenuItem
            key="copy"
            text={t('inputs.array.action.copy')}
            icon={CopyIcon}
            onClick={handleCopy}
          />
        ),
        !disableActions.includes('duplicate') && (
          <MenuItem
            key="duplicate"
            text={t('inputs.array.action.duplicate')}
            icon={AddDocumentIcon}
            onClick={handleDuplicate}
          />
        ),
        !(disableActions.includes('add') || disableActions.includes('addBefore')) && (
          <InsertMenuGroup
            key="add-before"
            pos="before"
            types={insertableTypes}
            onInsert={handleInsert}
            text={t('inputs.array.action.add-before')}
            icon={InsertAboveIcon}
            disabled={maxReached}
            disabledReason={maxReachedReason}
          />
        ),
        !disableActions.includes('add') && !disableActions.includes('addAfter') && (
          <InsertMenuGroup
            key="add-after"
            pos="after"
            types={insertableTypes}
            onInsert={handleInsert}
            text={t('inputs.array.action.add-after')}
            icon={InsertBelowIcon}
            disabled={maxReached}
            disabledReason={maxReachedReason}
          />
        ),
      ].filter(Boolean),
    [
      maxReached,
      maxReachedReason,
      disableActions,
      handleCopy,
      handleDuplicate,
      handleInsert,
      insertableTypes,
      onRemove,
      t,
    ],
  )

  const menu = useMemo(
    () =>
      readOnly || menuItems.length === 0 ? null : (
        <MenuButton
          button={<ContextMenuButton />}
          id={`${inputId}-menuButton`}
          popover={MENU_BUTTON_POPOVER_PROPS}
          menu={<Menu>{menuItems}</Menu>}
        />
      ),
    [inputId, menuItems, readOnly],
  )

  const isGrid = parentSchemaType.options?.layout === 'grid'

  if (isGrid) {
    return (
      <CellLayout
        tone={tone}
        readOnly={!!readOnly}
        menu={menu}
        dragHandle={sortable}
        presence={
          presence.length === 0 ? null : <FieldPresence presence={presence} maxAvatars={1} />
        }
        validation={
          validation.length > 0 ? (
            <div {...stylex.props(styles.validation)}>
              <FormFieldValidationStatus validation={validation} />
            </div>
          ) : null
        }
      >
        <div {...stylex.props(styles.cell)}>{children}</div>
      </CellLayout>
    )
  }

  return (
    <RowLayout
      tone={tone}
      readOnly={!!readOnly}
      menu={menu}
      dragHandle={sortable}
      presence={presence.length === 0 ? null : <FieldPresence presence={presence} maxAvatars={1} />}
      validation={
        validation.length > 0 ? (
          <div {...stylex.props(styles.validation)}>
            <FormFieldValidationStatus validation={validation} />
          </div>
        ) : null
      }
    >
      <div ref={ref} {...stylex.props(styles.row, schemaType ? styles.rowEnd : styles.rowCenter)}>
        <div {...stylex.props(styles.inner)}>
          <div {...stylex.props(styles.content)}>{children}</div>
        </div>
      </div>
    </RowLayout>
  )
}
