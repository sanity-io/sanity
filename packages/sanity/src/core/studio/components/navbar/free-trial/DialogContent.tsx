import {Heading} from '@astryxdesign/core/Heading'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {CloseIcon} from '@sanity/icons/Close'
import * as stylex from '@stylexjs/stylex'
import {type CSSProperties} from 'react'

import {Button} from '../../../../../ui-components/button/Button'
import {Dialog} from '../../../../../ui-components/dialog/Dialog'
import {useColorSchemeValue} from '../../../colorScheme'
import {UpsellDescriptionSerializer} from '../../../upsell/upsellDescriptionSerializer/UpsellDescriptionSerializer'
import {type TrialDialogDismissedInfo} from './__telemetry__/trialDialogEvents.telemetry'
import {type FreeTrialDialog} from './types'

const styles = stylex.create({
  // Absolutely positioned button that closes the dialog
  closeButton: {
    borderRadius: '9999px',
    position: 'absolute',
    right: primitives['--sanity-space-3'],
    top: primitives['--sanity-space-3'],
    zIndex: 20,
  },
  dialog: {
    maxWidth: '22.5rem',
  },
  image: {
    height: '196px',
    objectFit: 'cover',
    width: '100%',
  },
  heading: {
    fontSize: primitives['--sanity-font-heading-2-font-size'],
    lineHeight: primitives['--sanity-font-heading-2-line-height'],
  },
  headingBox: {
    marginBlockStart: primitives['--sanity-space-3'],
    paddingInline: primitives['--sanity-space-2'],
  },
  description: {
    marginBlockStart: primitives['--sanity-space-4'],
    paddingBlockEnd: primitives['--sanity-space-3'],
  },
})

// The close button sits on the image: it stays white in every colour scheme, and without a
// background or shadow of its own
const CLOSE_BUTTON_STYLE = {
  '--_sel-bg': 'transparent',
  '--_sel-fg': 'white',
  '--_sel-hovered-bg': 'transparent',
  '--_sel-hovered-fg': 'white',
  '--_sel-icon': 'white',
  '--_sel-pressed-bg': 'transparent',
  '--_sel-pressed-fg': 'white',
  'boxShadow': 'none',
  'color': 'white',
} as CSSProperties

interface ModalContentProps {
  content: FreeTrialDialog
  onClose: (action?: TrialDialogDismissedInfo['dialogDismissAction']) => void
  onOpenNext: () => void
  onOpenUrlCallback: () => void
  open: boolean
}

export function DialogContent({
  onClose,
  onOpenNext,
  onOpenUrlCallback,
  content,
  open,
}: ModalContentProps) {
  function handleClose() {
    onClose('xClick')
  }
  function handleClickOutside() {
    onClose('outsideClick')
  }
  function handleCTAClose() {
    onClose('ctaClicked')
  }
  const schemeValue = useColorSchemeValue()
  if (!open) return null
  return (
    <Dialog
      {...stylex.props(styles.dialog)}
      id="free-trial-modal"
      onClose={onClose}
      onClickOutside={handleClickOutside}
      padding={false}
      __unstable_hideCloseButton
      scheme={schemeValue}
      footer={{
        cancelButton: content.secondaryButton?.text
          ? {
              text: content.secondaryButton.text,
              mode: 'bleed',
              tone: 'default',
              onClick: handleClose,
            }
          : undefined,
        confirmButton: {
          text: content.ctaButton?.text,
          mode: 'default',
          tone: 'primary',
          ...(content.ctaButton?.action === 'openUrl'
            ? {
                href: content.ctaButton.url,
                target: '_blank',
                rel: 'noopener noreferrer',
                as: 'a',
                onClick: onOpenUrlCallback,
              }
            : {
                onClick: content.ctaButton?.action === 'openNext' ? onOpenNext : handleCTAClose,
              }),
        },
      }}
    >
      <Button
        {...stylex.props(styles.closeButton)}
        icon={CloseIcon}
        mode="bleed"
        tone="default"
        onClick={handleClose}
        style={CLOSE_BUTTON_STYLE}
        tabIndex={-1}
        tooltipProps={null}
      />
      {content.image && (
        <img
          {...stylex.props(styles.image)}
          src={content.image.asset.url}
          alt={content.image.asset.altText ?? ''}
        />
      )}
      <VStack padding={3}>
        <div {...stylex.props(styles.headingBox)}>
          <Heading hasCapsize level={2} weight="semibold" xstyle={styles.heading}>
            {content.headingText}
          </Heading>
        </div>
        <div {...stylex.props(styles.description)}>
          <UpsellDescriptionSerializer blocks={content.descriptionText} />
        </div>
      </VStack>
    </Dialog>
  )
}
