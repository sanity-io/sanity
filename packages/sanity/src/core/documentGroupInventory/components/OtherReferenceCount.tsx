import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import * as stylex from '@stylexjs/stylex'

import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../i18n/localeNamespaces'

const styles = stylex.create({
  root: {
    padding: primitives['--sanity-space-2'],
  },
  info: {
    display: 'inline-flex',
  },
  icon: {
    width: primitives['--sanity-font-text-1-icon-size'],
    height: primitives['--sanity-font-text-1-icon-size'],
    margin: '-0.375rem',
  },
})

export const OtherReferenceCount = (props: {totalCount: number; references: unknown[]}) => {
  const {t} = useTranslation(studioLocaleNamespace)
  const difference = props.totalCount - props.references.length

  if (!difference) {
    return null
  }

  return (
    <div {...stylex.props(styles.root)}>
      <HStack align="center" gap={2} wrap="wrap">
        <Text as="div" color="secondary" hasCapsize type="supporting">
          {t('document-group.delete.other-reference-count.title', {count: difference})}
        </Text>
        <Tooltip
          portal
          placement="top"
          content={t('document-group.delete.other-reference-count.tooltip')}
        >
          {/* Focusable, so the tooltip opens for keyboard users too, and named with its text */}
          <span
            {...stylex.props(styles.info)}
            tabIndex={0}
            role="img"
            aria-label={t('document-group.delete.other-reference-count.tooltip')}
            data-testid="other-reference-count-info"
          >
            <Icon icon={InfoOutlineIcon} xstyle={styles.icon} />
          </span>
        </Tooltip>
      </HStack>
    </div>
  )
}
