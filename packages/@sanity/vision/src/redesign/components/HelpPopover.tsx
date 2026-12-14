import {HelpCircleIcon} from '@sanity/icons/HelpCircle'
import {type KeyboardEvent, type ReactNode, useEffect, useId, useRef, useState} from 'react'
import {
  Link,
  Popover,
  PressArea,
  Text,
  useClickOutsideEvent,
  useLayer,
  VStack,
  type Placement,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {useTranslation} from 'sanity/i18n'

import {visionLocaleNamespace} from '../../i18n'
import * as styles from './HelpPopover.module.css'

export interface HelpPopoverProps {
  /** Names the help button for assistive technology, and heads the popover without a `title` */
  label: string
  /** The popover's heading */
  title?: string
  /** The explanation, one paragraph per entry */
  content?: string | readonly string[]
  /** More help after the paragraphs */
  children?: ReactNode
  /** Linked as "Read docs" at the bottom of the popover */
  docsUrl?: string
  placement?: Placement
  testId?: string
}

interface HelpDialogProps extends Pick<HelpPopoverProps, 'children' | 'docsUrl' | 'testId'> {
  id: string
  title: string
  paragraphs: readonly string[]
  /** The popover this is in, and the button that opened it: a press on either is not outside */
  popover: HTMLElement | null
  button: HTMLElement | null
  onClose: () => void
}

/** The popover's content, which takes focus when the popover opens */
function HelpDialog(props: HelpDialogProps) {
  const {id, title, paragraphs, children, docsUrl, testId, popover, button, onClose} = props
  const {t} = useTranslation(visionLocaleNamespace)
  const titleId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)
  const {isTopLayer} = useLayer()
  useClickOutsideEvent(isTopLayer && onClose, () => [popover, button])

  // Every time it opens, so Tab reaches its docs link: the content mounts with the popover
  useEffect(() => {
    dialogRef.current?.focus({preventScroll: true})
  }, [])

  return (
    <div
      aria-labelledby={titleId}
      className={styles.content}
      data-testid={testId ? `${testId}-content` : undefined}
      id={id}
      ref={dialogRef}
      role="dialog"
      tabIndex={-1}
    >
      <VStack gap={3}>
        <Text as="div" id={titleId} size={1} trim={true} weight="medium">
          {title}
        </Text>
        {paragraphs.map((paragraph) => (
          <Text as="p" key={paragraph} muted size={1} trim={true}>
            {paragraph}
          </Text>
        ))}
        {children && <VStack gap={2}>{children}</VStack>}
        {docsUrl && (
          <Text as="div" size={1} trim={true}>
            <Link
              data-testid={testId ? `${testId}-docs` : undefined}
              href={docsUrl}
              openInNewTab
              style={{color: 'var(--card-link-color)'}}
              underlined={false}
            >
              {t('vision.help.read-docs')} &rarr;
            </Link>
          </Text>
        )}
      </VStack>
    </div>
  )
}

/**
 * A help button that opens its explanation in a popover: a heading, text that can be selected
 * and copied, and a "Read docs" link when there is a page about it. The popover closes on
 * Escape, which gives focus back to the button, and on a click outside it.
 */
export function HelpPopover(props: HelpPopoverProps) {
  const {label, title = label, content, children, docsUrl, placement = 'bottom-start'} = props
  const {testId} = props
  const [open, setOpen] = useState(false)
  const [popover, setPopover] = useState<HTMLDivElement | null>(null)
  const [button, setButton] = useState<HTMLButtonElement | null>(null)
  const dialogId = useId()
  const paragraphs = content === undefined ? [] : typeof content === 'string' ? [content] : content

  return (
    <Popover
      animate
      content={
        <HelpDialog
          button={button}
          docsUrl={docsUrl}
          id={dialogId}
          onClose={() => setOpen(false)}
          paragraphs={paragraphs}
          popover={popover}
          testId={testId}
          title={title}
        >
          {children}
        </HelpDialog>
      }
      // The popover closes on Escape. The key goes no further, so a dialog or menu that holds
      // the help button stays open, and focus goes back to the button.
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key !== 'Escape') return
        event.stopPropagation()
        setOpen(false)
        button?.focus()
      }}
      open={open}
      placement={placement}
      portal
      ref={setPopover}
    >
      <PressArea
        // Only while open: the popover mounts the dialog on opening, so before it the id would
        // name nothing
        aria-controls={open ? dialogId : undefined}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={label}
        data-testid={testId}
        onClick={() => setOpen((current) => !current)}
        ref={setButton}
        type="button"
      >
        {/* Trimmed like the label beside it, so the button does not make its row taller */}
        <Text muted={!open} size={1} trim={true}>
          <HelpCircleIcon />
        </Text>
      </PressArea>
    </Popover>
  )
}
