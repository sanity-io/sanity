import {
  type PrepareViewOptions,
  type SanityDocument,
  type SchemaType,
  type SortOrdering,
} from '@sanity/types'
import {type ComponentType, use, useMemo} from 'react'
import {useObservable} from 'react-rx'
import {
  type DocumentPreviewStore,
  type GeneralPreviewLayoutKey,
  usePerspective,
  useWorkspace,
} from 'sanity'
import {PreviewCardContext} from 'sanity/_singletons'
import {Flex} from 'ui5'

import {DocumentVersionsFlyoutList} from '../../../core/components/documentStatus/DocumentVersionsFlyoutList'
import {DocumentVersionsStatus} from '../../../core/components/documentStatus/DocumentVersionsStatus'
import {DocumentVersionsStatusIndicator} from '../../../core/components/documentStatusIndicator/DocumentVersionsStatusIndicator'
import {getDefaultVariant} from '../../../core/perspective/getDefaultVariant'
import {DocumentPreviewPresence} from '../../../core/presence/DocumentPreviewPresence'
import {SanityDefaultPreview} from '../../../core/preview/components/SanityDefaultPreview'
import {getPreviewStateObservable} from '../../../core/preview/utils/getPreviewStateObservable'
import {getPreviewValueWithFallback} from '../../../core/preview/utils/getPreviewValueWithFallback'
import {useDocumentVersions} from '../../../core/releases/hooks/useDocumentVersions'
import {ServerValidationBadge} from '../../../core/serverValidation/ServerValidationBadge'
import {type DocumentPresence} from '../../../core/store/presence/types'
import {getPublishedId} from '../../../core/util/draftUtils'
import {TooltipDelayGroupProvider} from '../../../ui-components/tooltipDelayGroupProvider/TooltipDelayGroupProvider'
import {getCreateVariantPaneParams} from './getCreateVariantPaneParams'
import {PaneItemVersionsFlyout, type PaneItemVersionsFlyoutActions} from './PaneItemVersionsFlyout'

export interface PaneItemPreviewProps {
  documentPreviewStore: DocumentPreviewStore
  /**
   * The child id the row links to. When it is set and the document group inventory is enabled,
   * hovering the row opens a flyout of the document's versions, which open the document with the
   * inventory open.
   */
  inventoryChildId?: string
  /**
   * With the document group inventory enabled and no row link: no versions popover on hover, as
   * on search results and reference previews. Set where the row is a link to the document only,
   * like the delete dialog's list of documents that refer to it.
   */
  quietVersionsStatus?: boolean
  icon: ComponentType | false
  layout: GeneralPreviewLayoutKey
  presence?: DocumentPresence[]
  schemaType: SchemaType
  sortOrder?: Pick<SortOrdering, 'by'>
  value: SanityDocument | {_id: string; _type: string}
}

const INITIAL_PREVIEW_STATE = {
  snapshot: null,
  isLoading: true,
  original: null,
}

/**
 * Preview component for _documents_ rendered in structure panes.
 *
 * Note that non-document previews are not handled by this component,
 * despite being pane items! Non-document previews bypass this entirely
 * and are rendered by `<SanityDefaultPreview>`.
 */
export function PaneItemPreview(props: PaneItemPreviewProps) {
  const {
    icon,
    inventoryChildId,
    layout,
    presence,
    quietVersionsStatus = false,
    schemaType,
    sortOrder,
    value,
  } = props
  const {beta} = useWorkspace()
  const inventoryEnabled = beta?.documentGroupInventory?.enabled === true
  const serverValidated =
    beta?.serverValidation?.enabled === true &&
    beta.serverValidation.types?.includes(schemaType.name) === true
  const versionsLinkChildId = inventoryEnabled ? inventoryChildId : undefined

  const publishedId = getPublishedId(value._id)
  const {versions} = useDocumentVersions({documentId: publishedId})
  const rowSelected = use(PreviewCardContext)?.selected
  const {perspectiveStack, selectedPerspective, selectedVariantNames} = usePerspective()
  // A variant with no version in the release in view opens with Manage versions ready to create it
  // there, instead of the document falling back to another version.
  const renderFlyoutList = (actions: PaneItemVersionsFlyoutActions) => (
    <DocumentVersionsFlyoutList
      documentGroupId={publishedId}
      viewingDocument={Boolean(rowSelected)}
      onOpenInventory={actions.onOpenInventory}
      onPickVersion={actions.onPickVersion}
      presence={presence}
      onPick={(variantId) =>
        actions.onPick(
          variantId,
          getCreateVariantPaneParams({variantId, selectedPerspective, versions}),
        )
      }
    />
  )

  const selectedVariantName = getDefaultVariant(selectedVariantNames)
  const viewOptions = useMemo((): PrepareViewOptions | undefined => {
    if (!sortOrder) return undefined
    return {
      ordering: {
        title: '',
        name: '',
        by: sortOrder.by,
      },
    }
  }, [sortOrder])
  const previewStateObservable = useMemo(() => {
    return getPreviewStateObservable(
      props.documentPreviewStore,
      schemaType,
      value._id,
      perspectiveStack,
      viewOptions,
      selectedVariantName,
    )
  }, [
    props.documentPreviewStore,
    schemaType,
    value._id,
    perspectiveStack,
    viewOptions,
    selectedVariantName,
  ])

  const {
    snapshot,
    original,
    isLoading: previewIsLoading,
  } = useObservable(previewStateObservable, INITIAL_PREVIEW_STATE)

  const isLoading = previewIsLoading

  const status = isLoading ? null : (
    <TooltipDelayGroupProvider>
      <Flex alignItems="center" gap={3}>
        {/* With the flyout on, it is the row's only overlay: who is editing shows on its rows */}
        {presence && presence.length > 0 && (
          <DocumentPreviewPresence presence={presence} tooltip={!versionsLinkChildId} />
        )}
        {serverValidated && (
          <ServerValidationBadge
            documentId={value._id}
            documentPreviewStore={props.documentPreviewStore}
            perspectiveStack={perspectiveStack}
          />
        )}
        {versionsLinkChildId ? (
          <PaneItemVersionsFlyout childId={versionsLinkChildId} renderList={renderFlyoutList}>
            <DocumentVersionsStatusIndicator documentVersions={versions} />
          </PaneItemVersionsFlyout>
        ) : (
          <DocumentVersionsStatusIndicator documentVersions={versions} />
        )}
      </Flex>
    </TooltipDelayGroupProvider>
  )

  // With the inventory on, the flyout of the row replaces the read-only versions popover, and a
  // quiet row shows neither.
  const tooltip =
    versionsLinkChildId || (inventoryEnabled && quietVersionsStatus) ? undefined : (
      <DocumentVersionsStatus documentGroupId={publishedId} />
    )

  return (
    <SanityDefaultPreview
      {...getPreviewValueWithFallback({snapshot, original, fallback: value})}
      isPlaceholder={isLoading}
      icon={icon}
      layout={layout}
      status={status}
      tooltip={tooltip}
      tooltipPlacement="beside"
    />
  )
}
