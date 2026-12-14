import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Skeleton} from '@astryxdesign/core/Skeleton'
import {VStack} from '@astryxdesign/core/VStack'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import * as stylex from '@stylexjs/stylex'

import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {StudioCard} from '../../../../astryx'
import {TextWithTone} from '../../../../components/textWithTone/TextWithTone'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {getDocumentVersionVariantId} from '../../../../util/getDocumentVersionVariant'
import {getVariantId} from '../../../../variants/tool/util'
import {releasesLocaleNamespace} from '../../../i18n'
import {ReleaseDocumentPreview} from '../../components/ReleaseDocumentPreview'
import {type VisibleColumn} from '../../components/Table/types'
import {useScheduledDraftRowDocument} from '../hooks/useScheduledDraftRowDocument'
import {type TableRelease} from '../ReleasesOverview'
import {ScheduledDraftMissingDocumentPreview} from './ScheduledDraftMissingDocumentPreview'

const layout = stylex.create({
  boxLayout: {padding: 4, paddingLeft: 8, paddingRight: 8, flexBasis: '0%', flexGrow: 1},
  flexBasis0FlexGrow1: {flexBasis: '0%', flexGrow: 1},
  paddingRight12: {paddingRight: 12},
})

export const ScheduledDraftDocumentPreview: VisibleColumn<TableRelease>['cell'] = ({
  datum: release,
  cellProps,
}) => {
  const {t} = useTranslation(releasesLocaleNamespace)
  const {
    firstDocument,
    firstDocumentValidation,
    loading: documentsLoading,
    missingDocument,
  } = useScheduledDraftRowDocument(release)

  if (missingDocument) {
    return (
      <ScheduledDraftMissingDocumentPreview
        cellProps={cellProps}
        missingDocument={missingDocument}
      />
    )
  }

  const isLoading = release.isLoading || documentsLoading || !firstDocument

  if (isLoading) {
    return (
      <HStack align="center" paddingInline={2} paddingBlock={3} {...cellProps}>
        <Skeleton data-ui="Skeleton" height="32px" radius={2} width="100%" />
      </HStack>
    )
  }

  const validationErrorCount =
    firstDocumentValidation?.filter((validation) => validation.level === 'error').length || 0
  const variantRef = getDocumentVersionVariantId({_system: firstDocument._system})
  const variantId = variantRef ? getVariantId(variantRef) : undefined

  return (
    <VStack {...cellProps} xstyle={layout.boxLayout}>
      <StudioCard radius={2} tone={validationErrorCount ? 'critical' : 'inherit'}>
        <HStack align="center" gap={2}>
          <div {...stylex.props(layout.flexBasis0FlexGrow1)}>
            <ReleaseDocumentPreview
              documentId={firstDocument._id}
              documentTypeName={firstDocument._type}
              releaseId={release._id}
              releaseState={release.state}
              isCardinalityOneRelease
              documentRevision={firstDocument._rev}
              layout="default"
              variantId={variantId}
            />
          </div>
          {validationErrorCount > 0 && (
            <div {...stylex.props(layout.paddingRight12)}>
              <Tooltip
                portal
                placement="bottom-end"
                content={
                  <TextWithTone muted size={1} tone="critical">
                    <HStack align="center" gap={3} padding={1}>
                      <Icon
                        icon={ErrorOutlineIcon}
                        color="error"
                        size="md"
                        style={{margin: '-0.375rem'}}
                      />
                      {t('document-validation.error', {count: validationErrorCount})}
                    </HStack>
                  </TextWithTone>
                }
              >
                <Icon
                  icon={ErrorOutlineIcon}
                  color="error"
                  size="md"
                  style={{margin: '-0.375rem'}}
                />
              </Tooltip>
            </div>
          )}
        </HStack>
      </StudioCard>
    </VStack>
  )
}
