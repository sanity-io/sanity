import * as stylex from '@stylexjs/stylex'

import {Text, Box, Flex, VStack} from '../../../../kit'
import {Button} from '../../../../ui-components/button/Button'
import {Popover, type PopoverProps} from '../../../../ui-components/popover/Popover'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {commentsLocaleNamespace} from '../../i18n'

const fadeIn = stylex.keyframes({
  from: {opacity: 0},
  to: {opacity: 1},
})

const styles = stylex.create({
  root: {
    maxWidth: 280,
  },
  // Fade in the popover after 500ms
  popover: {
    animationDelay: '500ms',
    animationDuration: '200ms',
    animationFillMode: 'forwards',
    animationName: fadeIn,
    opacity: 0,
  },
})

interface CommentsOnboardingPopoverProps extends Omit<PopoverProps, 'content'> {
  //   ...
  onDismiss: () => void
}

export function CommentsOnboardingPopover(props: CommentsOnboardingPopoverProps) {
  const {onDismiss, ...rest} = props
  const {t} = useTranslation(commentsLocaleNamespace)

  return (
    <Popover
      content={
        <Box padding={4} xstyle={styles.root}>
          <VStack gap={3}>
            <Text weight="medium" size={1} as="div" trim={true}>
              {t('onboarding.header')}
            </Text>

            <Text size={1} as="div" trim={true}>
              {t('onboarding.body')}
            </Text>

            <Flex justifyContent="flex-end" marginTop={2}>
              <Button text={t('onboarding.dismiss')} tone="primary" onClick={onDismiss} />
            </Flex>
          </VStack>
        </Box>
      }
      open
      portal
      xstyle={styles.popover}
      {...rest}
    />
  )
}
