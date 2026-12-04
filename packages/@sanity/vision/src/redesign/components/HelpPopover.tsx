import {HelpCircleIcon} from '@sanity/icons/HelpCircle'
import {type KeyboardEvent, type ReactNode, useId, useRef, useState} from 'react'
import {useTranslation} from 'sanity/i18n'
import {Link, type Placement, Popover, PressArea, Text, VStack} from 'ui5'

import {visionLocaleNamespace} from '../../i18n'
import {useOnPopoverOpen} from '../hooks/useOnPopoverOpen'
import * as styles from './HelpPopover.module.css'
import * as themeStyles from './themeTokens.module.css'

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
}

/** The popover's content. It takes focus every time it shows, so Tab reaches its docs link. */
function HelpDialog({id, title, paragraphs, children, docsUrl, testId}: HelpDialogProps) {
  const {t} = useTranslation(visionLocaleNamespace)
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()

  useOnPopoverOpen(ref, () => ref.current?.focus({preventScroll: true}))

  return (
    <div
      aria-labelledby={titleId}
      className={styles.content}
      data-testid={testId ? `${testId}-content` : undefined}
      id={id}
      ref={ref}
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
  const dialogId = useId()
  const paragraphs = content === undefined ? [] : typeof content === 'string' ? [content] : content

  return (
    <Popover
      className={themeStyles.themeTokens}
      content={
        <HelpDialog
          docsUrl={docsUrl}
          id={dialogId}
          paragraphs={paragraphs}
          testId={testId}
          title={title}
        >
          {children}
        </HelpDialog>
      }
      fullBleed
      // The popover closes itself on Escape. The key goes no further, so a dialog or menu that
      // holds the help button stays open.
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Escape') event.stopPropagation()
      }}
      onBeforeToggle={(event) => setOpen(event.newState === 'open')}
      placement={placement}
    >
      <PressArea
        // Only while open: `Popover` mounts the dialog on the first opening, so before it the id
        // would name nothing
        aria-controls={open ? dialogId : undefined}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={label}
        data-testid={testId}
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
