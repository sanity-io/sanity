import {
  PortableTextEditor,
  usePortableTextEditor,
  usePortableTextEditorSelection,
} from '@portabletext/editor'
import {CollapseIcon} from '@sanity/icons/Collapse'
import {ExpandIcon} from '@sanity/icons/Expand'
import {type ObjectSchemaType, type Path, type SchemaType} from '@sanity/types'
import {Flex, Box} from '@sanity/ui'
import {clsx} from 'clsx'
import {memo, type MouseEvent, useCallback, useMemo, useState} from 'react'

import {Button} from '../../../../../ui-components/button/Button'
import {useElementSize} from '../../../../../ui-components/hooks/useElementSize'
import {useToast} from '../../../../../ui-components/toast/useToast'
import {useRovingFocus} from '../../../../components/rovingFocus/useRovingFocus'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useResolveInitialValueForType} from '../../../../store/document/useResolveInitialValueForType'
import {type PortableTextInputHotkeys} from '../hooks/useHotKeys'
import {ActionMenu} from './ActionMenu'
import {BlockStyleSelect} from './BlockStyleSelect'
import {getBlockStyles, getInsertMenuItems} from './helpers'
import {useActionGroups} from './hooks'
import {InsertMenu} from './InsertMenu'
import {
  actionMenuBoxWithInsertMenu,
  fullscreenButtonBox,
  rootFlex,
  styleSelectBox,
  styleSelectFlex,
} from './Toolbar.css'
import {type BlockItem, type BlockStyleItem, type PTEToolbarActionGroup} from './types'
import {useToolbarSchemaTypes} from './useToolbarSchemaTypes'

interface ToolbarProps {
  /** Whether annotation and block menu buttons should fully collapse at smaller element widths */
  collapsible?: boolean
  hotkeys: PortableTextInputHotkeys
  isFullscreen: boolean
  onMemberOpen: (relativePath: Path) => void
  onToggleFullscreen: () => void
  readOnly?: boolean
}

const SLOW_INITIAL_VALUE_LIMIT = 300

const IS_MAC =
  typeof window != 'undefined' && /Mac|iPod|iPhone|iPad/.test(window.navigator.platform)

const InnerToolbar = memo(function InnerToolbar({
  actionGroups,
  blockStyles,
  collapsible,
  disabled,
  insertMenuItems,
  isFullscreen,
  onToggleFullscreen,
}: {
  actionGroups: PTEToolbarActionGroup[]
  blockStyles: BlockStyleItem[]
  collapsible?: boolean
  disabled: boolean
  insertMenuItems: BlockItem[]
  isFullscreen: boolean
  onToggleFullscreen: () => void
}) {
  const {t} = useTranslation()
  const actionsLen = actionGroups.reduce((acc, x) => acc + x.actions.length, 0)
  const showActionMenu = actionsLen > 0
  const showInsertMenu = insertMenuItems.length > 0
  const [rootElement, setRootElement] = useState<HTMLDivElement | null>(null)
  const rootElementSize = useElementSize(rootElement)

  const collapsed = collapsible && rootElementSize ? rootElementSize.border.width < 400 : false
  const showBlockStyleSelect = blockStyles.length > 1

  useRovingFocus({
    rootElement: rootElement,
  })

  const preventEditorBlurOnToolbarMouseDown = useCallback((e: MouseEvent) => {
    e.preventDefault()
  }, [])

  return (
    <Flex
      alignItems="center"
      className={rootFlex}
      ref={setRootElement}
      onMouseDown={preventEditorBlurOnToolbarMouseDown}
    >
      {showBlockStyleSelect && (
        <Flex
          className={styleSelectFlex}
          {...(collapsed ? {flexBasis: '0%', flexGrow: 1} : undefined)}
        >
          <Box
            className={styleSelectBox}
            padding={isFullscreen ? 2 : 1}
            data-testid="block-style-select"
          >
            <BlockStyleSelect
              disabled={disabled}
              items={blockStyles}
              // send the boundary in cases of PTEs within PTEs
              boundaryElement={rootElement}
            />
          </Box>
        </Flex>
      )}

      <Flex flexBasis="0%" flexGrow={1}>
        {showActionMenu && (
          <Box
            className={clsx(showInsertMenu && actionMenuBoxWithInsertMenu)}
            {...(collapsed ? undefined : {flexBasis: '0%', flexGrow: 1})}
            padding={isFullscreen ? 2 : 1}
          >
            <ActionMenu
              disabled={disabled}
              collapsed={collapsed}
              groups={actionGroups}
              isFullscreen={isFullscreen}
            />
          </Box>
        )}

        {showInsertMenu && (
          <Box
            {...(collapsed ? undefined : {flexBasis: '0%', flexGrow: 1})}
            padding={isFullscreen ? 2 : 1}
          >
            <InsertMenu
              disabled={disabled}
              collapsed={collapsed}
              items={insertMenuItems}
              isFullscreen={isFullscreen}
            />
          </Box>
        )}
      </Flex>
      <Box className={fullscreenButtonBox} padding={isFullscreen ? 2 : 1}>
        <Button
          aria-label={t('inputs.portable-text.action.expand-editor')}
          icon={isFullscreen ? CollapseIcon : ExpandIcon}
          data-testid={isFullscreen ? 'fullscreen-button-collapse' : 'fullscreen-button-expand'}
          mode="bleed"
          onClick={onToggleFullscreen}
          tooltipProps={{
            content: t(
              isFullscreen
                ? 'inputs.portable-text.action.collapse-editor'
                : 'inputs.portable-text.action.expand-editor',
            ),
            hotkeys: [`${IS_MAC ? 'Cmd' : 'Ctrl'}`, 'Enter'],
            placement: isFullscreen ? 'bottom' : 'top',
            portal: 'default',
          }}
        />
      </Box>
    </Flex>
  )
})

export function Toolbar(props: ToolbarProps) {
  const {collapsible, hotkeys, isFullscreen, readOnly, onMemberOpen, onToggleFullscreen} = props
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const editor = usePortableTextEditor()
  const schemaTypes = useToolbarSchemaTypes()
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const selection = usePortableTextEditorSelection()
  const resolveInitialValueForType = useResolveInitialValueForType()
  const disabled = readOnly || !selection

  const {push} = useToast()

  const resolveInitialValue = useCallback(
    (type: ObjectSchemaType) => {
      let isSlow = false
      const slowTimer = setTimeout(() => {
        isSlow = true
        push({
          id: 'resolving-initial-value',
          status: 'info',
          title: 'Resolving initial value…',
        })
      }, SLOW_INITIAL_VALUE_LIMIT)
      return resolveInitialValueForType(type as unknown as SchemaType, {})
        .then((value) => {
          if (isSlow) {
            // I found no way to close an existing toast, so this will replace the message in the
            // "Resolving initial value…"-toast and then make sure it gets closed.
            push({
              id: 'resolving-initial-value',
              status: 'info',
              duration: 500,
              title: 'Initial value resolved',
            })
          }
          return value
        })
        .catch((error) => {
          push({
            title: `Could not resolve initial value`,
            id: 'resolving-initial-value',
            description: `Unable to resolve initial value for type: ${type.name}: ${error.message}.`,
            status: 'error',
          })

          return undefined
        })
        .finally(() => clearTimeout(slowTimer))
    },
    [push, resolveInitialValueForType],
  )

  const handleInsertBlock = useCallback(
    async (type: ObjectSchemaType) => {
      const initialValue = await resolveInitialValue(type)
      // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
      const path = PortableTextEditor.insertBlock(editor, type, initialValue)
      if (path) {
        onMemberOpen(path)
      }
    },
    [editor, onMemberOpen, resolveInitialValue],
  )

  const handleInsertInline = useCallback(
    async (type: ObjectSchemaType) => {
      const initialValue = await resolveInitialValue(type)
      // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
      const path = PortableTextEditor.insertChild(editor, type, initialValue)
      if (path) {
        onMemberOpen(path)
      }
    },
    [editor, onMemberOpen, resolveInitialValue],
  )

  const actionGroups = useActionGroups({
    hotkeys,
    onMemberOpen,
    resolveInitialValue,
    disabled,
  })

  const blockStyles = useMemo(() => getBlockStyles(schemaTypes), [schemaTypes])

  const insertMenuItems = useMemo(
    () => getInsertMenuItems(schemaTypes, disabled, handleInsertBlock, handleInsertInline),
    [disabled, schemaTypes, handleInsertBlock, handleInsertInline],
  )

  return (
    <InnerToolbar
      actionGroups={actionGroups}
      blockStyles={blockStyles}
      collapsible={collapsible}
      disabled={disabled}
      insertMenuItems={insertMenuItems}
      isFullscreen={isFullscreen}
      onToggleFullscreen={onToggleFullscreen}
    />
  )
}
