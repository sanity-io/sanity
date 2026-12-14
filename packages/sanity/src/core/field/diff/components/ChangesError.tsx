import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {StudioCard} from '../../../astryx'
import {mutedStyles} from '../../../form/inputs/arrays/common/typography'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {MissingSinceDocumentError} from '../../../store/events/getDocumentChanges'

const styles = stylex.create({
  revision: {
    paddingTop: primitives['--sanity-space-2'],
  },
})

/**
 * @internal
 * */
export function ChangesError({error}: {error?: Error | null}) {
  const {t} = useTranslation()
  const revisionNotFoundError = error instanceof MissingSinceDocumentError
  return (
    <StudioCard tone="caution" padding={3}>
      <VStack gap={3}>
        <Text as="h3" color="inherit" hasCapsize type="label">
          {t('changes.error-title')}
        </Text>
        <Text as="p" color="inherit" hasCapsize type="supporting" xstyle={mutedStyles.text}>
          {t('changes.error-description')}
        </Text>
        {revisionNotFoundError && (
          <div {...stylex.props(styles.revision)}>
            <Text as="p" color="inherit" hasCapsize type="supporting" xstyle={mutedStyles.text}>
              <Translate
                i18nKey="changes.missing-since-document-error"
                t={t}
                values={{revisionId: error.revisionId}}
                components={{Break: 'br'}}
              />
            </Text>
          </div>
        )}
      </VStack>
    </StudioCard>
  )
}
