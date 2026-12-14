import {AddIcon} from '@sanity/icons/Add'
import {SearchIcon} from '@sanity/icons/Search'
import {isDeprecatedSchemaType} from '@sanity/types'
import {
  type ChangeEvent,
  type CSSProperties,
  type KeyboardEvent,
  lazy,
  Suspense,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react'
import ReactFocusLock from 'react-focus-lock'

import {Button, type ButtonProps} from '../../../../../ui-components/button/Button'
import {Dialog} from '../../../../../ui-components/dialog/Dialog'
import {Popover} from '../../../../../ui-components/popover/Popover'
import {Tooltip, type TooltipProps} from '../../../../../ui-components/tooltip/Tooltip'
import {
  Card,
  Flex,
  Text,
  TextInput,
  type TextInputProps,
  useClickOutsideEvent,
  VStack,
} from '../../../../../ui-kit'
import {InsufficientPermissionsMessage} from '../../../../components/InsufficientPermissionsMessage'
import {useSchema} from '../../../../hooks/useSchema'
import {useGetI18nText} from '../../../../i18n/hooks/useGetI18nText'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useCurrentUser} from '../../../../store/user/hooks'
import {useColorSchemeValue} from '../../../colorScheme'
import {filterOptions} from './filter'
import {
  dialog,
  headerCard,
  itemHeightVar,
  maxItemsVar,
  popover,
  popoverList,
} from './NewDocumentButton.css'
import {type NewDocumentListProps} from './NewDocumentList'
import {INLINE_PREVIEW_HEIGHT} from './NewDocumentListOption'
import {type ModalType, type NewDocumentOption} from './types'

// The list of templates (a virtualized list of previews) only renders while the menu is open
const NewDocumentList = lazy(() => import('./NewDocumentList.lazy'))

const MAX_DISPLAYED_ITEMS = 10

interface NewDocumentButtonProps {
  canCreateDocument: boolean
  loading: boolean
  modal?: ModalType
  options: NewDocumentOption[]
}

/**
 * @internal
 */
export function NewDocumentButton(props: NewDocumentButtonProps) {
  const {canCreateDocument, modal = 'popover', loading, options} = props

  const [open, setOpen] = useState<boolean>(false)
  const [searchQuery, setSearchQuery] = useState<string>('')
  const popoverRef = useRef<HTMLDivElement | null>(null)
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const [buttonElement, setButtonElement] = useState<HTMLButtonElement | null>(null)
  const [searchInputElement, setSearchInputElement] = useState<HTMLInputElement | null>(null)
  const {t} = useTranslation()
  const getI18nText = useGetI18nText(options)

  const scheme = useColorSchemeValue()
  const currentUser = useCurrentUser()
  const schema = useSchema()

  const hasNewDocumentOptions = options.length > 0
  const disabled = !canCreateDocument || !hasNewDocumentOptions
  const placeholder = t('new-document.filter-placeholder')
  const title = t('new-document.title')
  const openDialogAriaLabel = t('new-document.open-dialog-aria-label')

  const validOptions = useMemo(
    () =>
      options.filter((option) => {
        const optionSchema = schema.get(option.schemaType)
        return optionSchema && !isDeprecatedSchemaType(optionSchema)
      }),
    [options, schema],
  )

  // Filter options based on search query
  const filteredOptions = useMemo(
    () => filterOptions(validOptions, searchQuery, getI18nText),
    [validOptions, searchQuery, getI18nText],
  )

  const handleSearchChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.currentTarget.value)
  }, [])

  const handleToggleOpen = useCallback(() => setOpen((v) => !v), [])

  const handleClose = useCallback(() => {
    setOpen(false)
    setSearchQuery('')
    buttonElement?.focus()
  }, [buttonElement])

  // Open popover on arrow down
  const handleOpenButtonKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === 'ArrowDown' && !open) {
        setOpen(true)
      }
    },
    [open],
  )

  // Close popover on escape or tab
  const handlePopoverKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if ((e.key === 'Escape' || e.key === 'Tab') && open) {
        handleClose()
      }
    },
    [handleClose, open],
  )

  // Close popover on click outside
  useClickOutsideEvent(open && handleClose, () => [
    buttonElement,
    dialogRef.current,
    popoverRef.current,
  ])

  const sharedListProps: NewDocumentListProps = useMemo(
    () => ({
      currentUser,
      loading: loading,
      onDocumentClick: handleToggleOpen,
      options: filteredOptions,
      searchQuery: searchQuery,
      preview: modal === 'popover' ? 'inline' : 'default',
      textInputElement: searchInputElement,
    }),
    [
      currentUser,
      filteredOptions,
      handleToggleOpen,
      loading,
      modal,
      searchInputElement,
      searchQuery,
    ],
  )

  // Shared text input props for the popover and dialog
  const sharedTextInputProps: TextInputProps = useMemo(
    () => ({
      '__unstable_disableFocusRing': true,
      'border': false,
      'data-testid': 'new-document-button-search-input',
      'defaultValue': searchQuery,
      'disabled': loading,
      'icon': SearchIcon,
      'onChange': handleSearchChange,
      'placeholder': placeholder,
      'ref': setSearchInputElement,
    }),
    [handleSearchChange, loading, placeholder, searchQuery],
  )

  // Shared open button props for the popover and dialog
  const sharedOpenButtonProps: ButtonProps = useMemo(
    () => ({
      'aria-label': openDialogAriaLabel,
      'data-testid': 'new-document-button',
      'disabled': disabled || loading,
      'icon': AddIcon,
      'text': '',
      'mode': 'bleed',
      'onClick': handleToggleOpen,
      'ref': setButtonElement,
      'selected': open,
    }),
    [disabled, handleToggleOpen, loading, open, openDialogAriaLabel],
  )

  // Tooltip content for the open button
  const tooltipContent: TooltipProps['content'] = useMemo(() => {
    if (!hasNewDocumentOptions) {
      return (
        <Text size={1} as="div" trim={true}>
          {t('new-document.no-document-types-label')}
        </Text>
      )
    }

    if (canCreateDocument) {
      return (
        <Text size={1} as="div" trim={true}>
          {t('new-document.create-new-document-label')}
        </Text>
      )
    }

    return (
      <InsufficientPermissionsMessage currentUser={currentUser} context="create-any-document" />
    )
  }, [canCreateDocument, currentUser, hasNewDocumentOptions, t])

  // Shared tooltip props for the popover and dialog
  const sharedTooltipProps: TooltipProps = useMemo(
    () => ({
      content: tooltipContent,
      disabled: loading || open,
      scheme: scheme,
    }),
    [loading, open, scheme, tooltipContent],
  )

  // Dialog
  if (modal === 'dialog') {
    return (
      <>
        <Tooltip {...sharedTooltipProps}>
          <div>
            <Button {...sharedOpenButtonProps} />
          </div>
        </Tooltip>

        {open && (
          <Dialog
            className={dialog}
            header={title}
            id="create-new-document-dialog"
            onClickOutside={handleClose}
            onClose={handleClose}
            ref={dialogRef}
            scheme={scheme}
            width={1}
          >
            <Flex flexDirection="column" flexBasis="0%" flexGrow={1} height="100%">
              <Card className={headerCard} padding={2} borderBottom>
                <TextInput
                  data-testid="new-document-button-search-input"
                  {...sharedTextInputProps}
                />
              </Card>

              <Flex flexDirection="column" overflow="hidden">
                <Suspense fallback={null}>
                  <NewDocumentList {...sharedListProps} />
                </Suspense>
              </Flex>
            </Flex>
          </Dialog>
        )}
      </>
    )
  }

  // Popover
  return (
    <Popover
      className={popover}
      constrainSize
      onKeyDown={handlePopoverKeyDown}
      open={open}
      tone="default"
      portal
      radius={3}
      ref={popoverRef}
      scheme={scheme}
      content={
        <Flex
          as={ReactFocusLock}
          flexDirection="column"
          flexBasis="0%"
          flexGrow={1}
          height="100%"
          returnFocus
        >
          <Card className={headerCard} sizing="border">
            <VStack>
              <Card borderBottom padding={1}>
                <TextInput {...sharedTextInputProps} fontSize={1} radius={1} />
              </Card>
            </VStack>
          </Card>

          <Flex
            className={popoverList}
            flexDirection="column"
            overflow="hidden"
            style={
              {
                [itemHeightVar]: `${INLINE_PREVIEW_HEIGHT}px`,
                [maxItemsVar]: MAX_DISPLAYED_ITEMS,
              } as CSSProperties
            }
          >
            {open && (
              <Suspense fallback={null}>
                <NewDocumentList {...sharedListProps} />
              </Suspense>
            )}
          </Flex>
        </Flex>
      }
    >
      <div>
        <Tooltip {...sharedTooltipProps}>
          <div>
            <Button
              {...sharedOpenButtonProps}
              aria-expanded={open}
              aria-haspopup="true"
              onKeyDown={handleOpenButtonKeyDown}
            />
          </div>
        </Tooltip>
      </div>
    </Popover>
  )
}
