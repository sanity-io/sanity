import {Heading} from '@astryxdesign/core/Heading'
import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {Button} from '../../../../../ui-components/button/Button'
import {StudioCard} from '../../../../astryx'
import {UpsellDescriptionSerializer} from '../../../upsell/upsellDescriptionSerializer/UpsellDescriptionSerializer'
import {type TrialDialogDismissedInfo} from './__telemetry__/trialDialogEvents.telemetry'
import {type FreeTrialDialog} from './types'

const styles = stylex.create({
  container: {
    maxWidth: primitives['--sanity-container-0'],
    minWidth: 0,
    width: '100%',
  },
  image: {
    height: '180px',
    objectFit: 'cover',
    width: '100%',
  },
  heading: {
    fontSize: primitives['--sanity-font-heading-1-font-size'],
    lineHeight: primitives['--sanity-font-heading-1-line-height'],
  },
  headingBox: {
    marginBlockStart: primitives['--sanity-space-3'],
    paddingInline: primitives['--sanity-space-2'],
  },
  description: {
    marginBlockStart: primitives['--sanity-space-4'],
  },
})

interface PopoverContentProps {
  content: FreeTrialDialog
  handleClose: (action?: TrialDialogDismissedInfo['dialogDismissAction']) => void
  handleOpenNext: () => void
}

export function PopoverContent({content, handleClose, handleOpenNext}: PopoverContentProps) {
  return (
    <StudioCard overflow="hidden" radius={3}>
      <VStack xstyle={styles.container}>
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
        <HStack gap={3} justify="end" padding={3}>
          {content.secondaryButton?.text && (
            <Button
              mode="bleed"
              text={content.secondaryButton.text}
              tone="default"
              onClick={() => handleClose('xClick')}
            />
          )}
          <Button
            mode="default"
            tooltipProps={null}
            text={content.ctaButton?.text}
            autoFocus
            tone="primary"
            {...(content.ctaButton?.action === 'openUrl'
              ? {
                  href: content.ctaButton.url,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  as: 'a',
                }
              : {
                  onClick:
                    content.ctaButton?.action === 'openNext'
                      ? handleOpenNext
                      : () => handleClose('ctaClicked'),
                })}
          />
        </HStack>
      </VStack>
    </StudioCard>
  )
}
