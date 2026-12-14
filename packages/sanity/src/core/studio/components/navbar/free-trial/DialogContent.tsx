import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {CloseIcon} from '@sanity/icons/Close'
import * as stylex from '@stylexjs/stylex'

import {Box, Flex, Heading} from '../../../../../kit'
import {Button} from '../../../../../ui-components/button/Button'
import {Dialog} from '../../../../../ui-components/dialog/Dialog'
import {useColorSchemeValue} from '../../../colorScheme'
import {UpsellDescriptionSerializer} from '../../../upsell/upsellDescriptionSerializer/UpsellDescriptionSerializer'
import {type TrialDialogDismissedInfo} from './__telemetry__/trialDialogEvents.telemetry'
import {type FreeTrialDialog} from './types'

const styles = stylex.create({
  // The close button sits over the image, so it takes a light colour whatever the scheme.
  closeButton: {
    '--card-fg-color': {
      'default': primitives['--sanity-palette-white'],
      ':hover': primitives['--sanity-palette-white'],
    },
    'backgroundColor': 'transparent',
    'borderRadius': 9999,
    'boxShadow': 'none',
    'color': primitives['--sanity-palette-white'],
    'position': 'absolute',
    'right': 12,
    'top': 12,
    'zIndex': 20,
  },
  image: {
    height: 196,
    objectFit: 'cover',
    width: '100%',
  },
  dialog: {
    maxWidth: '22.5rem',
  },
})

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
      className={stylex.props(styles.dialog).className}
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
        className={stylex.props(styles.closeButton).className}
        icon={CloseIcon}
        mode="bleed"
        tone="default"
        onClick={handleClose}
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
      <Flex padding={3} flexDirection={'column'}>
        <Box paddingX={2} marginTop={3}>
          <Heading as="h2" size={2} trim>
            {content.headingText}
          </Heading>
        </Box>
        <Box marginTop={4} paddingBottom={3}>
          <UpsellDescriptionSerializer blocks={content.descriptionText} />
        </Box>
      </Flex>
    </Dialog>
  )
}
