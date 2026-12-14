import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {CloseIcon} from '@sanity/icons/Close'
import * as stylex from '@stylexjs/stylex'

import {Button} from '../../../../ui-components/button/Button'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {textStyles} from '../../components/textStyles'
import {commentsLocaleNamespace} from '../../i18n'

const styles = stylex.create({
  root: {
    height: '100%',
  },
  title: {
    flexBasis: '0%',
    flexGrow: 1,
    paddingBlock: primitives['--sanity-space-2'],
    paddingInline: primitives['--sanity-space-3'],
  },
  close: {
    flexShrink: 0,
  },
})

/**
 * What the inspector shows when the feature check failed. Whether the plan has comments is then
 * unknown, so it fails closed, and the panel says so since the inspector can still be opened
 * (menu item, field button, link).
 */
export function CommentsInspectorUnavailable({onClose}: {onClose: () => void}) {
  const {t} = useTranslation(commentsLocaleNamespace)

  return (
    <VStack xstyle={styles.root}>
      <HStack align="center" padding={2}>
        <HStack xstyle={styles.title}>
          <Text as="h1" color="inherit" hasCapsize type="label">
            {t('feature-name')}
          </Text>
        </HStack>
        <HStack padding={1} xstyle={styles.close}>
          <Button
            aria-label={t('close-pane-button-text-aria-label')}
            icon={CloseIcon}
            mode="bleed"
            onClick={onClose}
            tooltipProps={{content: t('close-pane-button-text')}}
          />
        </HStack>
      </HStack>
      <HStack padding={5}>
        <Text color="inherit" type="supporting" xstyle={textStyles.muted}>
          {t('inspector.unavailable.text')}
        </Text>
      </HStack>
    </VStack>
  )
}
