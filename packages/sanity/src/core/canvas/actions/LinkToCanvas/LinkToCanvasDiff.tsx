import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {VStack} from '@astryxdesign/core/VStack'
import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ArrowRightIcon} from '@sanity/icons/ArrowRight'
import {ComposeSparklesIcon} from '@sanity/icons/ComposeSparkles'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {type SanityDocument} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {motion} from 'motion/react'

import {StudioCard} from '../../../astryx'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {ReleaseAvatarIcon} from '../../../releases/components/ReleaseAvatar'
import {getDocumentVariantType} from '../../../util/getDocumentVariantType'
import {canvasLocaleNamespace} from '../../i18n'
import {DocumentDiff} from './DocumentDiff/DocumentDiff'

const styles = stylex.create({
  chipPositive: {
    borderRadius: 9999,
    color: semantic['--sanity-color-ghost-positive-enabled-fg'],
  },
  chipCaution: {
    borderRadius: 9999,
    color: semantic['--sanity-color-ghost-caution-enabled-fg'],
  },
  details: {
    marginTop: 12,
  },
})

function VersionChip({id, showSparkles}: {id: string; showSparkles?: boolean}) {
  const documentVariantType = getDocumentVariantType(id)
  const badgeTitle = documentVariantType === 'published' ? 'Published' : 'Draft'
  const badgeTone = documentVariantType === 'published' ? 'positive' : 'caution'

  return (
    <StudioCard
      tone={badgeTone}
      padding={2}
      paddingRight={3}
      xstyle={badgeTone === 'positive' ? styles.chipPositive : styles.chipCaution}
    >
      <HStack gap={2} align="center">
        {/* oxlint-disable-next-line no-deprecated -- will fix in follow up PR */}
        <ReleaseAvatarIcon tone={documentVariantType === 'published' ? 'positive' : 'caution'} />
        <TextWithTone tone={badgeTone} size={1} weight="medium">
          {badgeTitle}
        </TextWithTone>
        {showSparkles && <Icon icon={ComposeSparklesIcon} size="sm" />}
      </HStack>
    </StudioCard>
  )
}

export function LinkToCanvasDiff({
  originalDocument,
  mappedDocument,
}: {
  originalDocument: SanityDocument | undefined
  mappedDocument: SanityDocument | undefined
}) {
  const {t} = useTranslation(canvasLocaleNamespace)

  return (
    <motion.div
      initial={{opacity: 0}}
      animate={{opacity: 1}}
      exit={{opacity: 0}}
      transition={{duration: 0.3}}
    >
      <StudioCard tone="critical" padding={2} radius={3}>
        <HStack gap={2} align="start">
          <VStack padding={1}>
            <Icon icon={WarningOutlineIcon} size="md" color="inherit" />
          </VStack>
          <VStack gap={2}>
            <VStack padding={1}>
              <TextWithTone tone="critical" size={1} weight="semibold">
                {t('dialog.confirm-document-changes.title')}
              </TextWithTone>
            </VStack>
            <VStack padding={1}>
              <TextWithTone tone="critical" size={1} weight="medium">
                {t('dialog.confirm-document-changes.description')}
              </TextWithTone>
            </VStack>
          </VStack>
        </HStack>
      </StudioCard>
      <StudioCard radius={3} border xstyle={styles.details}>
        <VStack padding={3}>
          <HStack gap={2} align="center">
            <VersionChip id={originalDocument?._id || ''} />
            <Icon icon={ArrowRightIcon} size="md" />
            <VersionChip id={mappedDocument?._id || ''} showSparkles />
          </HStack>
        </VStack>
        <StudioCard borderBottom />
        {originalDocument && mappedDocument && (
          <VStack padding={3}>
            <DocumentDiff baseDocument={originalDocument} document={mappedDocument} />
          </VStack>
        )}
      </StudioCard>
    </motion.div>
  )
}
