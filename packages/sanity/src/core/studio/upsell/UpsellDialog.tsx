import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {CloseIcon} from '@sanity/icons/Close'
import {LaunchIcon} from '@sanity/icons/Launch'
import * as stylex from '@stylexjs/stylex'

import {Box, Flex} from '../../../kit'
import {Button} from '../../../ui-components/button/Button'
import {Dialog} from '../../../ui-components/dialog/Dialog'
import {type UpsellData} from './types'
import {
  type InterpolationProp,
  UpsellDescriptionSerializer,
} from './upsellDescriptionSerializer/UpsellDescriptionSerializer'

const styles = stylex.create({
  // Absolute positioned button to close the dialog, white over the image. It sets the colour
  // variables the button reads, so the icon is white at rest and on hover
  closeButton: {
    '--card-fg-color': primitives['--sanity-palette-white'],
    '--card-icon-color': primitives['--sanity-palette-white'],
    'backgroundColor': 'transparent',
    'borderRadius': 9999,
    'boxShadow': 'none',
    'color': primitives['--sanity-palette-white'],
    'position': 'absolute',
    'right': primitives['--sanity-space-3'],
    'top': primitives['--sanity-space-3'],
    'zIndex': 20,
  },
  // The dialog's card isn't positioned, so the close button anchors to this box, which is the
  // card's top edge
  content: {
    position: 'relative',
  },
  image: {
    height: 200,
    objectFit: 'cover',
    width: '100%',
  },
})

/** @internal */
export interface UpsellDialogProps {
  data?: UpsellData | null
  open?: boolean
  onClose: () => void
  onPrimaryClick: () => void
  onSecondaryClick: () => void
  interpolation?: InterpolationProp
}

/**
 * The dialog every upsell renders its `/journey/<feature>` content in: the image, the description
 * and the CTA and secondary buttons the content names. Renders nothing without `data`.
 *
 * @internal
 */
export function UpsellDialog(props: UpsellDialogProps) {
  const {data, open = true, onClose, onPrimaryClick, onSecondaryClick, interpolation} = props

  if (!data || !open) {
    return null
  }

  return (
    <Dialog
      id="upsell-dialog"
      onClose={onClose}
      onClickOutside={onClose}
      __unstable_hideCloseButton
      bodyHeight="100%"
      padding={false}
      zOffset={800}
      footer={{
        cancelButton: data.secondaryButton?.text
          ? {
              text: data.secondaryButton.text,
              mode: 'bleed',
              tone: 'default',
              iconRight: LaunchIcon,
              ...(data.secondaryButton.url && {
                target: '_blank',
                rel: 'noopener noreferrer',
                as: 'a',
                href: data.secondaryButton.url,
              }),
              onClick: onSecondaryClick,
            }
          : undefined,
        confirmButton: {
          text: data.ctaButton?.text,
          mode: 'default',
          tone: 'default',
          ...(data.ctaButton.url && {
            target: '_blank',
            rel: 'noopener noreferrer',
            as: 'a',
            href: data.ctaButton.url,
          }),
          onClick: onPrimaryClick,
        },
      }}
    >
      <Box xstyle={styles.content}>
        <Button
          xstyle={styles.closeButton}
          icon={CloseIcon}
          mode="bleed"
          tone="default"
          onClick={onClose}
          tabIndex={-1}
          tooltipProps={null}
        />
        {data.image && (
          <img
            src={data.image.asset.url}
            alt={data.image.asset.altText ?? ''}
            {...stylex.props(styles.image)}
          />
        )}
        <Box padding={3} marginTop={data.image ? 2 : 0} paddingTop={data.image ? 0 : 4}>
          <Flex gap={4} paddingBottom={2} flexDirection="column">
            <UpsellDescriptionSerializer
              blocks={data.descriptionText}
              interpolation={interpolation}
            />
          </Flex>
        </Box>
      </Box>
    </Dialog>
  )
}
