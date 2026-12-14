import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {CloseIcon} from '@sanity/icons/Close'
import {LaunchIcon} from '@sanity/icons/Launch'
import * as stylex from '@stylexjs/stylex'
import {type CSSProperties} from 'react'

import {Button} from '../../../ui-components/button/Button'
import {Dialog} from '../../../ui-components/dialog/Dialog'
import {type UpsellData} from './types'
import {
  type InterpolationProp,
  UpsellDescriptionSerializer,
} from './upsellDescriptionSerializer/UpsellDescriptionSerializer'

const WHITE = primitives['--sanity-palette-white']

/** White on the image in every state, with no chrome: overrides of the studio `Button`'s colours. */
const CLOSE_BUTTON_COLORS = {
  '--_sel-bg': 'transparent',
  '--_sel-border': 'transparent',
  '--_sel-fg': WHITE,
  '--_sel-icon': WHITE,
  '--_sel-hovered-bg': 'transparent',
  '--_sel-hovered-border': 'transparent',
  '--_sel-hovered-fg': WHITE,
  '--_sel-pressed-bg': 'transparent',
  '--_sel-pressed-border': 'transparent',
  '--_sel-pressed-fg': WHITE,
  'boxShadow': 'none',
} as CSSProperties

const styles = stylex.create({
  // Positions the close button over the image; its colours go on the button itself
  // (`CLOSE_BUTTON_COLORS`), which paints from its own custom properties rather than inheriting
  closeButton: {
    position: 'absolute',
    right: primitives['--sanity-space-3'],
    top: primitives['--sanity-space-3'],
    zIndex: 20,
  },
  image: {
    height: 200,
    objectFit: 'cover',
    width: '100%',
  },
  body: {padding: primitives['--sanity-space-3']},
  bodyWithImage: {marginTop: primitives['--sanity-space-2'], paddingTop: 0},
  bodyWithoutImage: {paddingTop: primitives['--sanity-space-4']},
  description: {paddingBottom: primitives['--sanity-space-2']},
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
      <div {...stylex.props(styles.closeButton)}>
        <Button
          icon={CloseIcon}
          mode="bleed"
          tone="default"
          onClick={onClose}
          radius="full"
          style={CLOSE_BUTTON_COLORS}
          tabIndex={-1}
          tooltipProps={null}
        />
      </div>
      {data.image && (
        <img
          src={data.image.asset.url}
          alt={data.image.asset.altText ?? ''}
          {...stylex.props(styles.image)}
        />
      )}
      <div
        {...stylex.props(styles.body, data.image ? styles.bodyWithImage : styles.bodyWithoutImage)}
      >
        <VStack gap={5} xstyle={styles.description}>
          <UpsellDescriptionSerializer
            blocks={data.descriptionText}
            interpolation={interpolation}
          />
        </VStack>
      </div>
    </Dialog>
  )
}
