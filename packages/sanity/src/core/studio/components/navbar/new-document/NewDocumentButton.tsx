import {HStack} from '@astryxdesign/core/HStack'
import {TextInput, type TextInputProps} from '@astryxdesign/core/TextInput'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {AddIcon} from '@sanity/icons/Add'
import {SearchIcon} from '@sanity/icons/Search'
import {isDeprecatedSchemaType} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {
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
import {StudioCard, useClickOutsideEvent} from '../../../../astryx'
import {InsufficientPermissionsMessage} from '../../../../components/InsufficientPermissionsMessage'
import {useSchema} from '../../../../hooks/useSchema'
import {useGetI18nText} from '../../../../i18n/hooks/useGetI18nText'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useCurrentUser} from '../../../../store/user/hooks'
import {useColorSchemeValue} from '../../../colorScheme'
import {layoutStyles} from '../layoutStyles'
import {filterOptions} from './filter'
import {type NewDocumentListProps} from './NewDocumentList'
import {INLINE_PREVIEW_HEIGHT} from './NewDocumentListOption'
import {type ModalType, type NewDocumentOption} from './types'

// The list of templates (a virtualized list of previews) only renders while the menu is open
const NewDocumentList = lazy(() => import('./NewDocumentList.lazy'))

const MAX_DISPLAYED_ITEMS = 10

const styles = stylex.create({
  popover: {
    borderRadius: primitives['--sanity-radius-3'],
    display: 'flex',
    flexDirection: 'column',
    overflow: 'clip',
    position: 'relative',
    width: '320px',
  },
  root: {
    display: 'flex',
    flexBasis: '0%',
    flexDirection: 'column',
    flexGrow: 1,
    height: '100%',
    minHeight: 0,
    minWidth: 0,
  },
  headerCard: {
    boxSizing: 'border-box',
    minHeight: 'max-content',
  },
  searchControl: {
    borderWidth: 0,
    boxShadow: 'none',
  },
  dialogList: {
    overflow: 'hidden',
  },
  // The height of the list is that of its items, times the most that show at once
  popoverList: {
    maxHeight: 'calc(var(--item-height) * var(--max-items) + var(--list-padding))',
    minHeight: 'var(--item-height)',
    overflow: 'hidden',
    position: 'relative',
  },
})

const POPOVER_LIST_STYLE = {
  '--item-height': `${INLINE_PREVIEW_HEIGHT}px`,
  '--list-padding': '0.5rem',
  '--max-items': MAX_DISPLAYED_ITEMS,
} as CSSProperties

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

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value)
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
      'controlXstyle': styles.searchControl,
      'data-testid': 'new-document-button-search-input',
      'isDisabled': loading,
      'isLabelHidden': true,
      'label': placeholder,
      'onChange': handleSearchChange,
      'placeholder': placeholder,
      'ref': setSearchInputElement,
      'startIcon': SearchIcon,
      'value': searchQuery,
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
    if (!hasNewDocumentOptions) return t('new-document.no-document-types-label')

    if (canCreateDocument) return t('new-document.create-new-document-label')

    return (
      <InsufficientPermissionsMessage currentUser={currentUser} context="create-any-document" />
    )
  }, [canCreateDocument, currentUser, hasNewDocumentOptions, t])

  // Shared tooltip props for the popover and dialog
  const sharedTooltipProps: TooltipProps = useMemo(
    () => ({
      content: tooltipContent,
      disabled: loading || open,
    }),
    [loading, open, tooltipContent],
  )

  // Dialog
  if (modal === 'dialog') {
    return (
      <>
        <Tooltip {...sharedTooltipProps}>
          <HStack>
            <Button {...sharedOpenButtonProps} />
          </HStack>
        </Tooltip>

        {open && (
          <Dialog
            header={title}
            id="create-new-document-dialog"
            onClickOutside={handleClose}
            onClose={handleClose}
            ref={dialogRef}
            scheme={scheme}
            width={1}
          >
            <VStack xstyle={styles.root}>
              <StudioCard borderBottom padding={2} xstyle={styles.headerCard}>
                <TextInput {...sharedTextInputProps} />
              </StudioCard>

              <VStack xstyle={[layoutStyles.shrinkable, styles.dialogList]}>
                <Suspense fallback={null}>
                  <NewDocumentList {...sharedListProps} />
                </Suspense>
              </VStack>
            </VStack>
          </Dialog>
        )}
      </>
    )
  }

  // Popover
  return (
    <Popover
      constrainSize
      onKeyDown={handlePopoverKeyDown}
      open={open}
      tone="default"
      portal
      radius={3}
      ref={popoverRef}
      scheme={scheme}
      content={
        <ReactFocusLock className={stylex.props(styles.root).className} returnFocus>
          <StudioCard xstyle={styles.headerCard}>
            <VStack xstyle={layoutStyles.shrinkable}>
              <StudioCard borderBottom padding={1}>
                <TextInput {...sharedTextInputProps} size="sm" />
              </StudioCard>
            </VStack>
          </StudioCard>

          <VStack style={POPOVER_LIST_STYLE} xstyle={[layoutStyles.shrinkable, styles.popoverList]}>
            {open && (
              <Suspense fallback={null}>
                <NewDocumentList {...sharedListProps} />
              </Suspense>
            )}
          </VStack>
        </ReactFocusLock>
      }
      {...stylex.props(styles.popover)}
    >
      <HStack>
        <Tooltip {...sharedTooltipProps}>
          <HStack>
            <Button
              {...sharedOpenButtonProps}
              aria-expanded={open}
              aria-haspopup="true"
              onKeyDown={handleOpenButtonKeyDown}
            />
          </HStack>
        </Tooltip>
      </HStack>
    </Popover>
  )
}
