import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type MouseEvent, type ReactNode} from 'react'

import {VisionCard} from '../../ui/VisionCard'

const styles = stylex.create({
  card: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: 0,
    flex: '1 1 auto',
    overflow: 'hidden',
  },
  header: {
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: 'var(--card-border-color)',
    flex: 'none',
    padding: primitives['--sanity-space-3'],
  },
  footer: {
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: 'var(--card-border-color)',
    flex: 'none',
  },
  body: {
    boxSizing: 'border-box',
    flex: '1 1 auto',
    minHeight: 0,
    overflow: 'auto',
  },
})

export interface VisionDialogProps {
  /** The dialog's accessible name, shown in its header */
  'header': ReactNode
  /** Called when the dialog asks to close: its close button, Escape and a press outside */
  'onClose': () => void
  /** Called on a press on the backdrop */
  'onClickOutside'?: () => void
  /** A theme container size, 0 to 5, for the dialog's width */
  'width'?: 0 | 1 | 2 | 3 | 4 | 5
  /** Along the bottom of the dialog, in a bar of its own */
  'footer'?: ReactNode
  'id'?: string
  'data-testid'?: string
  'children'?: ReactNode
}

/**
 * A modal dialog that is open while it is mounted. The native `<dialog>` hands focus back to what
 * had it when the dialog opened, as the button or menu that opened it, or the editor a shortcut
 * was pressed in. A press on its backdrop calls `onClickOutside`, and Escape and its close button
 * call `onClose`. Its content sits on a card, so it reads the studio's `--card-*` colors.
 */
export function VisionDialog(props: VisionDialogProps) {
  const {
    children,
    footer,
    header,
    id,
    onClickOutside,
    onClose,
    width,
    'data-testid': testId,
  } = props

  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) onClickOutside?.()
  }

  return (
    <Dialog
      data-testid={testId}
      id={id}
      isOpen
      onClick={handleClick}
      onOpenChange={(isOpen: boolean) => {
        if (!isOpen) onClose()
      }}
      padding={0}
      // `form` keeps the `dialog` role and lets Astryx's layer stack own Escape, while the
      // backdrop press stays with `onClickOutside`
      purpose="form"
      width={width === undefined ? undefined : `var(--sanity-container-${width})`}
    >
      <VisionCard xstyle={styles.card}>
        <div {...stylex.props(styles.header)}>
          <DialogHeader
            hasDivider={false}
            onOpenChange={(isOpen: boolean) => {
              if (!isOpen) onClose()
            }}
            title={header}
          />
        </div>
        <div {...stylex.props(styles.body)} data-ui="DialogContent">
          {children}
        </div>
        {footer ? <div {...stylex.props(styles.footer)}>{footer}</div> : null}
      </VisionCard>
    </Dialog>
  )
}
