import {Icon} from '@astryxdesign/core/Icon'
import {Link} from '@astryxdesign/core/Link'
import {Popover} from '@astryxdesign/core/Popover'
import {VStack} from '@astryxdesign/core/VStack'
import {HelpCircleIcon} from '@sanity/icons/HelpCircle'
import {type ReactNode, useId, useState} from 'react'
import {useTranslation} from 'sanity/i18n'

import {visionLocaleNamespace} from '../../i18n'
import {type Placement, toAstryxPlacement} from '../../ui/placement'
import {VisionText} from '../../ui/VisionText'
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
  title: string
  titleId: string
  paragraphs: readonly string[]
}

/** The popover's content, which takes focus when the popover opens */
function HelpDialog({titleId, title, paragraphs, children, docsUrl, testId}: HelpDialogProps) {
  const {t} = useTranslation(visionLocaleNamespace)

  return (
    <div className={styles.content} data-testid={testId ? `${testId}-content` : undefined}>
      <VStack gap={3}>
        <VisionText id={titleId} size={1} weight="medium">
          {title}
        </VisionText>
        {paragraphs.map((paragraph) => (
          <VisionText as="p" key={paragraph} muted size={1}>
            {paragraph}
          </VisionText>
        ))}
        {children && <VStack gap={2}>{children}</VStack>}
        {docsUrl && (
          <VisionText size={1}>
            <Link
              data-testid={testId ? `${testId}-docs` : undefined}
              href={docsUrl}
              isExternalLink
              type="inherit"
            >
              {t('vision.help.read-docs')} &rarr;
            </Link>
          </VisionText>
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
  const {
    label,
    title = label,
    content,
    children,
    docsUrl,
    placement: placementProp = 'bottom-start',
  } = props
  const {testId} = props
  const [open, setOpen] = useState(false)
  const titleId = useId()
  const {placement, alignment} = toAstryxPlacement(placementProp)
  const paragraphs = content === undefined ? [] : typeof content === 'string' ? [content] : content

  return (
    <Popover
      alignment={alignment}
      content={
        <HelpDialog
          docsUrl={docsUrl}
          paragraphs={paragraphs}
          testId={testId}
          title={title}
          titleId={titleId}
        >
          {children}
        </HelpDialog>
      }
      hasCloseButton={false}
      isOpen={open}
      label={title}
      onOpenChange={setOpen}
      padding={0}
      placement={placement}
    >
      <button
        aria-haspopup="dialog"
        aria-label={label}
        className={styles.helpButton}
        data-open={open ? '' : undefined}
        data-testid={testId}
        type="button"
      >
        {/* Sized like the label beside it, so the button does not make its row taller */}
        <Icon icon={HelpCircleIcon} size="sm" />
      </button>
    </Popover>
  )
}
