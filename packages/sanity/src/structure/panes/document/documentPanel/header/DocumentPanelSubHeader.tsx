import {ArrowLeftIcon} from '@sanity/icons/ArrowLeft'
import {memo, useMemo} from 'react'
import {useTranslation} from 'sanity/i18n'

import {CapabilityGate} from '../../../../../core/components/CapabilityGate'
import {isDocumentLoading} from '../../../../../document-editor/isDocumentLoading'
import {Button} from '../../../../../ui-components/button/Button'
import {PaneHeader} from '../../../../components/pane/PaneHeader'
import {usePane} from '../../../../components/pane/usePane'
import {usePaneRouter} from '../../../../components/paneRouter/usePaneRouter'
import {structureLocaleNamespace} from '../../../../i18n'
import {useStructureTool} from '../../../../useStructureTool'
import {useDocumentPane} from '../../useDocumentPane'
import {DocumentHeaderTabs} from './DocumentHeaderTabs'
import {DocumentHeaderTitle} from './DocumentHeaderTitle'
import {FavoriteToggle} from './FavoriteToggle'

/**
 * When not collapsed this component will render the title and the tabs.
 * This component will render inside the document panel and not with the DocumentPanelHeader
 */
export const DocumentPanelSubHeader = memo(function DocumentPanelHeader() {
  const {editState, views, documentId, displayed} = useDocumentPane()
  const {features} = useStructureTool()
  const {index, BackLink} = usePaneRouter()

  const showTabs = views.length > 1

  const {collapsed, isLast} = usePane()
  // Prevent focus if this is the last (non-collapsed) pane.
  const tabIndex = isLast && !collapsed ? -1 : 0

  // show the back button if both the feature is enabled and the current pane
  // is not the first
  const showBackButton = features.backButton && index > 0

  const {t} = useTranslation(structureLocaleNamespace)

  const title = useMemo(() => <DocumentHeaderTitle />, [])
  const tabs = useMemo(() => showTabs && <DocumentHeaderTabs />, [showTabs])

  const backButton = useMemo(
    () =>
      showBackButton && (
        <Button
          as={BackLink}
          data-as="a"
          icon={ArrowLeftIcon}
          mode="bleed"
          tooltipProps={{content: t('pane-header.back-button.text')}}
        />
      ),
    [BackLink, showBackButton, t],
  )

  const favoriteToggle = (
    <CapabilityGate capability="favorites" condition="available">
      <FavoriteToggle
        documentId={displayed?._id ?? documentId}
        documentType={displayed?._type ?? ''}
        documentExists={
          (editState?.ready &&
            (editState.version ?? editState.draft ?? editState.published) !== null) ??
          false
        }
      />
    </CapabilityGate>
  )

  return (
    <PaneHeader
      loading={isDocumentLoading(editState)}
      title={title}
      tabs={tabs}
      tabIndex={tabIndex}
      backButton={backButton}
      appendTitle={favoriteToggle}
    />
  )
})
