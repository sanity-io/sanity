import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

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
    maxWidth: '280px',
    padding: primitives['--sanity-space-4'],
  },
  actions: {
    marginTop: primitives['--sanity-space-2'],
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
      {...stylex.props(styles.popover)}
      content={
        <div {...stylex.props(styles.root)}>
          <VStack gap={3}>
            <Text as="div" color="inherit" hasCapsize type="label">
              {t('onboarding.header')}
            </Text>

            <Text as="div" color="inherit" hasCapsize type="supporting">
              {t('onboarding.body')}
            </Text>

            <HStack justify="end" xstyle={styles.actions}>
              <Button text={t('onboarding.dismiss')} tone="primary" onClick={onDismiss} />
            </HStack>
          </VStack>
        </div>
      }
      open
      portal
      {...rest}
    />
  )
}
