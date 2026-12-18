import {type ReleaseDocument} from '@sanity/client'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {type ReactNode, useCallback} from 'react'
import {usePerspective, useWorkspace} from 'sanity'
import {Translate, useTranslation} from 'sanity/i18n'
import {Text} from 'ui5'

import {
  isPerspectiveWriteable,
  type PerspectiveNotWriteableReason,
} from '../../../../../core/perspective/isPerspectiveWriteable'
import {ReleasesNav} from '../../../../../core/perspective/navbar/releases/ReleasesNav'
import {type ReleasesNavMenuItemPropsGetter} from '../../../../../core/perspective/types'
import {ReleaseTitle} from '../../../../../core/releases/components/ReleaseTitle'
import {VersionInlineBadge} from '../../../../../core/releases/components/VersionInlineBadge'
import {isReleaseDocument} from '../../../../../core/releases/store/types'
import {getReleaseTone} from '../../../../../core/releases/util/getReleaseTone'
import {structureLocaleNamespace} from '../../../../i18n'
import {mustChooseNewDocumentDestination} from '../../../../mustChooseNewDocumentDestination'
import {useDocumentPane} from '../../useDocumentPane'
import {type DocumentBannerDescription} from './types'

function ReleaseInactiveVersionBadge({
  children,
  fallbackTitle,
  releaseDoc,
}: {
  children?: ReactNode
  fallbackTitle?: string
  releaseDoc?: ReleaseDocument
}) {
  if (!releaseDoc) return null
  return (
    <ReleaseTitle title={releaseDoc.metadata.title} fallback={fallbackTitle ?? ''}>
      {() => <VersionInlineBadge $tone={getReleaseTone(releaseDoc)}>{children}</VersionInlineBadge>}
    </ReleaseTitle>
  )
}

/**
 * Why a new document can't be created in the selected perspective, or `undefined` when it can (or
 * the document already exists).
 */
function useNewDocumentDestinationReason(): PerspectiveNotWriteableReason | undefined {
  const {editState, schemaType} = useDocumentPane()
  const {selectedPerspective} = usePerspective()
  const workspace = useWorkspace()

  const isSelectedPerspectiveWriteable = isPerspectiveWriteable({
    selectedPerspective,
    isDraftModelEnabled: workspace.document.drafts.enabled,
    schemaType,
  })

  return !isSelectedPerspectiveWriteable.result &&
    mustChooseNewDocumentDestination({isSelectedPerspectiveWriteable, editState})
    ? isSelectedPerspectiveWriteable.reason
    : undefined
}

/**
 * A new document can't be created in the selected perspective. For example:
 *
 * - The published perspective (unless the schema type supports live-editing).
 * - Any release that's locked.
 */
export function useChooseNewDocumentDestinationBanner(): DocumentBannerDescription | null {
  const {t} = useTranslation(structureLocaleNamespace)
  const {t: tCore} = useTranslation()
  const {schemaType} = useDocumentPane()
  const {selectedPerspective} = usePerspective()
  const {
    document: {
      drafts: {enabled: isDraftModelEnabled},
    },
  } = useWorkspace()
  const reason = useNewDocumentDestinationReason()

  const menuItemProps = useCallback<ReleasesNavMenuItemPropsGetter>(
    ({perspective}) => ({
      disabled: !isPerspectiveWriteable({
        selectedPerspective: perspective,
        isDraftModelEnabled,
        schemaType,
      }).result,
    }),
    [isDraftModelEnabled, schemaType],
  )

  if (!reason) return null

  const releaseDoc = isReleaseDocument(selectedPerspective) ? selectedPerspective : undefined
  const releaseTitle = releaseDoc
    ? releaseDoc.metadata.title || tCore('release.placeholder-untitled-release')
    : undefined

  return {
    id: 'choose-new-document-destination',
    tone: 'caution',
    icon: WarningOutlineIcon,
    testId: 'choose-new-document-destination-banner',
    actions: <ReleasesNav menuItemProps={menuItemProps} />,
    content: (
      <Text size={1} as="div" trim={true} tone="caution">
        {reason === 'PUBLISHED_NOT_WRITEABLE' &&
          t('banners.choose-new-document-destination.cannot-create-published-document')}
        {reason === 'DRAFTS_NOT_WRITEABLE' &&
          t('banners.choose-new-document-destination.cannot-create-draft-document')}
        {reason === 'RELEASE_NOT_ACTIVE' && releaseDoc && releaseTitle && (
          <Translate
            t={t}
            i18nKey="banners.choose-new-document-destination.release-inactive"
            values={{
              title: releaseTitle,
            }}
            components={{VersionBadge: ReleaseInactiveVersionBadge}}
            componentProps={{
              fallbackTitle: tCore('release.placeholder-untitled-release'),
              releaseDoc,
            }}
          />
        )}
        <> {t('banners.choose-new-document-destination.choose-destination')}</>
      </Text>
    ),
  }
}
