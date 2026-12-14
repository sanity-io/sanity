import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {CheckmarkCircleIcon} from '@sanity/icons/CheckmarkCircle'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import * as stylex from '@stylexjs/stylex'
import {useEffect, useMemo, useState} from 'react'

import {ProgressIcon} from '../../../../ui-components/progressIcon/ProgressIcon'
import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {type StudioCardTone, StudioCard} from '../../../astryx'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {releasesLocaleNamespace} from '../../i18n'
import {getDocumentValidationLoading} from '../../util/getDocumentValidationLoading'
import {type DocumentInRelease} from './types'

const styles = stylex.create({
  pill: {
    borderRadius: '9999px',
  },
  // The progress icon is a glyph on a 25px grid, trimmed to the size of its disc
  progress: {
    fontSize: 21,
    margin: '-0.375rem',
  },
  status: {
    margin: '-0.375rem',
  },
})

export function ValidationProgressIndicator({
  documents,
  layout = 'default',
}: {
  documents: DocumentInRelease[]
  layout?: 'default' | 'minimal'
}) {
  const totalCount = documents.length
  const {validatedCount, isValidating, hasError} = getDocumentValidationLoading(documents)
  const [showCheckmark, setShowCheckmark] = useState(false)
  // in order if the caching has already happened once and the object is already at minimal,
  // We don't want to show the whole thing again - instead we want to keep the minimal layout
  const [hasFinishedOnce, setHasFinishedOnce] = useState(false)
  const {t} = useTranslation(releasesLocaleNamespace)

  const isFinished = useMemo(
    () => validatedCount === totalCount && validatedCount !== 0,
    [validatedCount, totalCount],
  )

  // Use minimal layout if explicitly set OR if validation has finished once
  const isMinimal = layout === 'minimal' || hasFinishedOnce

  // Add delay when validation is finished
  // so that we can show that it's finished but then show the checkmark
  // without the text
  useEffect(() => {
    if (isFinished) {
      const timer = setTimeout(() => {
        setShowCheckmark(true)
        setHasFinishedOnce(true)
      }, 2500)

      return () => clearTimeout(timer)
    }
    return undefined
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- pre-existing violation, to be fixed in a follow-up
  }, [isFinished, showCheckmark])

  useEffect(() => {
    // If it's not validating, we should not be showing the checkmark
    // it is only shown after a delay set by the previous useEffect
    if (isValidating) {
      // oxlint-disable-next-line react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
      setShowCheckmark(false)
    }
  }, [isValidating])

  // If it's not finished and not validating, we should not be showing anything
  // usually this happens when the release detail is first opened
  if (!isFinished && !isValidating) {
    return null
  }

  const tone: StudioCardTone = isValidating
    ? 'neutral'
    : isFinished && showCheckmark && !hasError
      ? 'transparent'
      : hasError
        ? 'critical'
        : 'positive'

  const cardBackground = isFinished && showCheckmark && !hasError ? 'transparent' : undefined

  return (
    <StudioCard
      padding={isMinimal ? 0 : 2}
      tone={tone}
      style={{
        background: cardBackground,
      }}
      xstyle={styles.pill}
    >
      <HStack gap={2}>
        {isValidating ? (
          <span {...stylex.props(styles.progress)}>
            <ProgressIcon progress={validatedCount / totalCount} />
          </span>
        ) : (
          <Tooltip
            content={hasError ? t('summary.errors-found') : t('summary.all-documents-validated')}
          >
            <Icon
              icon={hasError ? ErrorOutlineIcon : CheckmarkCircleIcon}
              size="md"
              style={{color: 'var(--card-icon-color)'}}
              xstyle={styles.status}
            />
          </Tooltip>
        )}
        {!showCheckmark && !isMinimal && (
          <TextWithTone muted size={1} tone={tone === 'transparent' ? 'neutral' : tone}>
            {isValidating
              ? t('summary.validating-documents', {validatedCount, totalCount})
              : hasError
                ? t('summary.all-documents-errors-found')
                : t('summary.all-documents-validated')}
          </TextWithTone>
        )}
      </HStack>
    </StudioCard>
  )
}
