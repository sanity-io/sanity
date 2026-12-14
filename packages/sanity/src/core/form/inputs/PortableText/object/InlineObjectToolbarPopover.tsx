import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {PortableTextEditor, usePortableTextEditor} from '@portabletext/editor'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {EditIcon} from '@sanity/icons/Edit'
import {TrashIcon} from '@sanity/icons/Trash'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, useCallback, useEffect, useRef, useState} from 'react'

import {Button} from '../../../../../ui-components/button/Button'
import {Popover, type PopoverProps} from '../../../../../ui-components/popover/Popover'
import {useGlobalKeyDown} from '../../../../astryx'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'

const styles = stylex.create({
  content: {
    padding: primitives['--sanity-space-1'],
  },
  title: {
    padding: primitives['--sanity-space-2'],
  },
})

const POPOVER_FALLBACK_PLACEMENTS: PopoverProps['fallbackPlacements'] = ['top', 'bottom']

interface InlineObjectToolbarPopoverProps {
  floatingBoundary: HTMLElement | null
  inlineObjectFocused: boolean
  inlineObjectOpen: boolean
  onOpenInlineObject: () => void
  onRemoveInlineObject: () => void
  referenceBoundary: HTMLElement | null
  referenceElement: HTMLElement | null
  title: string
}

export function InlineObjectToolbarPopover(props: InlineObjectToolbarPopoverProps): ReactNode {
  const {
    floatingBoundary,
    inlineObjectFocused,
    inlineObjectOpen,
    onOpenInlineObject,
    onRemoveInlineObject,
    referenceBoundary,
    referenceElement,
    title,
  } = props
  const [popoverOpen, setPopoverOpen] = useState<boolean>(false)
  const {t} = useTranslation()
  const editButtonRef = useRef<HTMLButtonElement | null>(null)
  const deleteButtonRef = useRef<HTMLButtonElement | null>(null)
  const focusTrappedRef = useRef<HTMLButtonElement | null>(null)
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const editor = usePortableTextEditor()
  const contentRef = useRef<HTMLDivElement | null>(null)

  const handleClosePopover = useCallback(() => {
    setPopoverOpen(false)
    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    PortableTextEditor.focus(editor)
    focusTrappedRef.current = null
  }, [editor])

  // Tab to edit button on tab
  // Close floating toolbar on Escape
  useGlobalKeyDown(
    useCallback(
      (event) => {
        if (!popoverOpen) {
          return
        }
        if (event.key === 'Tab') {
          if (
            inlineObjectFocused &&
            event.target instanceof HTMLElement &&
            event.target.contentEditable &&
            focusTrappedRef.current === null
          ) {
            event.preventDefault()
            editButtonRef.current?.focus()
            focusTrappedRef.current = editButtonRef.current
            return
          }
          if (event.target === deleteButtonRef.current) {
            event.preventDefault()
            event.stopPropagation()
            focusTrappedRef.current = null
            // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
            PortableTextEditor.focus(editor)
            return
          }
        }
        if (event.key === 'Escape') {
          handleClosePopover()
        }
      },
      [editor, inlineObjectFocused, handleClosePopover, popoverOpen],
    ),
  )

  useEffect(() => {
    focusTrappedRef.current = null
    if (inlineObjectOpen) {
      // oxlint-disable-next-line react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
      setPopoverOpen(false)
      return
    }
    if (inlineObjectFocused) {
      setPopoverOpen(true)
      return
    }
    setPopoverOpen(false)
  }, [inlineObjectFocused, inlineObjectOpen])

  const handleEditButtonClicked = useCallback(() => {
    setPopoverOpen(false)
    onOpenInlineObject()
  }, [onOpenInlineObject])

  const handleRemoveButtonClicked = useCallback(() => {
    setPopoverOpen(false)
    onRemoveInlineObject()
  }, [onRemoveInlineObject])

  return (
    <Popover
      open={!inlineObjectOpen && popoverOpen}
      floatingBoundary={floatingBoundary}
      constrainSize
      content={
        <div
          data-testid="inline-object-toolbar-popover"
          ref={contentRef}
          {...stylex.props(styles.content)}
        >
          <HStack gap={1}>
            <div {...stylex.props(styles.title)}>
              <Text as="div" color="inherit" hasCapsize type="label" weight="medium">
                {title}
              </Text>
            </div>
            <Button
              aria-label={t('inputs.portable-text.inline-object.edit-aria-label')}
              data-testid="edit-inline-object-button"
              icon={EditIcon}
              mode="bleed"
              onClick={handleEditButtonClicked}
              ref={editButtonRef}
              tabIndex={0}
              tooltipProps={{content: t('inputs.portable-text.inline-object.edit')}}
            />
            <Button
              aria-label={t('inputs.portable-text.inline-object.remove-aria-label')}
              data-testid="remove-inline-object-button"
              icon={TrashIcon}
              mode="bleed"
              onClick={handleRemoveButtonClicked}
              ref={deleteButtonRef}
              tabIndex={0}
              tone="critical"
              tooltipProps={{content: t('inputs.portable-text.inline-object.remove')}}
            />
          </HStack>
        </div>
      }
      fallbackPlacements={POPOVER_FALLBACK_PLACEMENTS}
      placement="top"
      portal
      preventOverflow
      referenceBoundary={referenceBoundary}
      referenceElement={referenceElement}
    />
  )
}
