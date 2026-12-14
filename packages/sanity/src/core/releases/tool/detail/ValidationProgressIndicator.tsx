import {semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {CheckmarkCircleIcon} from '@sanity/icons/CheckmarkCircle'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import * as stylex from '@stylexjs/stylex'
import {useEffect, useMemo, useState} from 'react'

import {Card, type CardTone, Flex, Icon, Text} from '../../../../kit'
import {ProgressIcon} from '../../../../ui-components/progressIcon/ProgressIcon'
import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {releasesLocaleNamespace} from '../../i18n'
import {getDocumentValidationLoading} from '../../util/getDocumentValidationLoading'
import {type DocumentInRelease} from './types'

const styles = stylex.create({
  // The kit's neutral card has the colours of the default one, so the pill keeps v4's grey fill
  neutral: {backgroundColor: semantic['--sanity-color-ghost-default-hovered-bg']},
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

  const tone: CardTone = isValidating
    ? 'neutral'
    : isFinished && showCheckmark && !hasError
      ? 'transparent'
      : hasError
        ? 'critical'
        : 'positive'

  const cardBackground = isFinished && showCheckmark && !hasError ? 'transparent' : undefined

  return (
    <Card
      padding={isMinimal ? 0 : 2}
      radius="full"
      tone={tone}
      xstyle={tone === 'neutral' ? styles.neutral : undefined}
      style={{
        background: cardBackground,
      }}
    >
      <Flex gap={2}>
        {isValidating ? (
          <Icon
            size={1}
            style={{margin: '-0.375rem'}}
            icon={<ProgressIcon progress={validatedCount / totalCount} />}
          />
        ) : (
          <Tooltip
            content={hasError ? t('summary.errors-found') : t('summary.all-documents-validated')}
          >
            <Icon
              size={1}
              style={{margin: '-0.375rem', color: 'var(--card-icon-color)'}}
              icon={hasError ? ErrorOutlineIcon : CheckmarkCircleIcon}
            />
          </Tooltip>
        )}
        {!showCheckmark && !isMinimal && (
          <Text
            muted
            size={1}
            as="div"
            trim={true}
            tone={tone === 'transparent' ? undefined : tone}
          >
            {isValidating
              ? t('summary.validating-documents', {validatedCount, totalCount})
              : hasError
                ? t('summary.all-documents-errors-found')
                : t('summary.all-documents-validated')}
          </Text>
        )}
      </Flex>
    </Card>
  )
}
