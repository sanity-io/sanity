import {Card} from '@sanity/ui'
import * as stylex from '@stylexjs/stylex'
import {Heading, Container, Flex, Box} from 'ui5'

import {Button} from '../../../../../ui-components/button/Button'
import {UpsellDescriptionSerializer} from '../../../upsell/upsellDescriptionSerializer/UpsellDescriptionSerializer'
import {type TrialDialogDismissedInfo} from './__telemetry__/trialDialogEvents.telemetry'
import {type FreeTrialDialog} from './types'

const styles = stylex.create({
  image: {
    objectFit: 'cover',
    width: '100%',
    height: 180,
  },
})

interface PopoverContentProps {
  content: FreeTrialDialog
  handleClose: (action?: TrialDialogDismissedInfo['dialogDismissAction']) => void
  handleOpenNext: () => void
}

export function PopoverContent({content, handleClose, handleOpenNext}: PopoverContentProps) {
  return (
    <Card radius={3} overflow={'hidden'}>
      <Container size={0}>
        {content.image && (
          <img
            {...stylex.props(styles.image)}
            src={content.image.asset.url}
            alt={content.image.asset.altText ?? ''}
          />
        )}
        <Flex padding={3} flexDirection={'column'}>
          <Box paddingX={2} marginTop={3}>
            <Heading as="h2" size={1} trim>
              {content.headingText}
            </Heading>
          </Box>
          <Box marginTop={4}>
            <UpsellDescriptionSerializer blocks={content.descriptionText} />
          </Box>
        </Flex>
        <Flex gap={3} justifyContent="flex-end" padding={3}>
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
        </Flex>
      </Container>
    </Card>
  )
}
