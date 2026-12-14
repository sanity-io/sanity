import {Text} from '@astryxdesign/core/Text'
import {CloseIcon} from '@sanity/icons/Close'
import {UnpublishIcon} from '@sanity/icons/Unpublish'
import * as stylex from '@stylexjs/stylex'
import {memo, useMemo, useState} from 'react'

import {Menu} from '../../../../../ui-components/menu/Menu'
import {MenuDivider} from '../../../../../ui-components/menu/MenuDivider'
import {MenuButton} from '../../../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../../../ui-components/menuItem/MenuItem'
import {StudioCard} from '../../../../astryx'
import {ContextMenuButton} from '../../../../components/contextMenuButton/ContextMenuButton'
import {InsufficientPermissionsMessage} from '../../../../components/InsufficientPermissionsMessage'
import {useConfiguredDocumentActionIds} from '../../../../config/document/useConfiguredDocumentActionIds'
import {type DocumentActionsVersionType} from '../../../../config/types'
import {useSchema} from '../../../../hooks/useSchema'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useDocumentPairPermissions} from '../../../../store/grants/documentPairPermissions'
import {useCurrentUser} from '../../../../store/user/hooks'
import {getPublishedId, getVersionFromId} from '../../../../util/draftUtils'
import {getDocumentVersionVariantId} from '../../../../util/getDocumentVersionVariant'
import {getVariantPublishedSibling} from '../../../../util/getTargetDocument'
import {type VariantId} from '../../../../variants/types'
import {DiscardVersionDialog} from '../../../components/dialog/DiscardVersionDialog'
import {UnpublishVersionDialog} from '../../../components/dialog/UnpublishVersionDialog'
import {useDocumentVersions} from '../../../hooks/useDocumentVersions'
import {releasesLocaleNamespace} from '../../../i18n'
import {textStyles} from '../../../textStyles'
import {isGoingToUnpublish} from '../../../util/isGoingToUnpublish'
import {type BundleDocumentRow} from '../ReleaseSummary'

const layout = stylex.create({
  displayflex: {display: 'flex'},
  padding12PaddingBottom8: {padding: 12, paddingBottom: 8},
})

interface UnpublishMenuItemProps {
  hasPermission: boolean
  isAlreadyUnpublished: boolean
  isPermissionsLoading: boolean
  isPublished: boolean
  isPublishStateResolving: boolean
  onClick: () => void
}

function UnpublishMenuItem({
  hasPermission,
  isAlreadyUnpublished,
  isPermissionsLoading,
  isPublished,
  isPublishStateResolving,
  onClick,
}: UnpublishMenuItemProps) {
  const {t} = useTranslation(releasesLocaleNamespace)
  const currentUser = useCurrentUser()
  const insufficientPermissions = !isPermissionsLoading && !hasPermission

  const tooltipContent = useMemo(() => {
    if (insufficientPermissions) {
      return (
        <InsufficientPermissionsMessage context="unpublish-document" currentUser={currentUser} />
      )
    }
    if (isPermissionsLoading || isPublishStateResolving) {
      return null
    }
    if (!isPublished) {
      return t('unpublish.no-published-version')
    }
    if (isAlreadyUnpublished) {
      return t('unpublish.already-unpublished')
    }

    return null
  }, [
    currentUser,
    insufficientPermissions,
    isAlreadyUnpublished,
    isPermissionsLoading,
    isPublished,
    isPublishStateResolving,
    t,
  ])

  return (
    <MenuItem
      text={t('action.unpublish')}
      icon={UnpublishIcon}
      disabled={
        isPermissionsLoading ||
        !hasPermission ||
        isPublishStateResolving ||
        !isPublished ||
        isAlreadyUnpublished
      }
      tooltipProps={{content: tooltipContent, disabled: !tooltipContent}}
      onClick={onClick}
    />
  )
}

/**
 * A variant's publish state is answered by its variant-of-published sibling; the row's
 * `publishedDocumentExists` addresses the base published document.
 */
function VariantUnpublishMenuItem({
  publishedId,
  variantId,
  ...menuItemProps
}: Omit<UnpublishMenuItemProps, 'isPublished' | 'isPublishStateResolving'> & {
  publishedId: string
  variantId: VariantId
}) {
  const {versions, loading} = useDocumentVersions({documentId: publishedId})

  const publishedSibling = useMemo(
    () => getVariantPublishedSibling({variant: variantId, documentVersions: versions}),
    [variantId, versions],
  )

  return (
    <UnpublishMenuItem
      {...menuItemProps}
      isPublished={publishedSibling !== undefined}
      isPublishStateResolving={loading}
    />
  )
}

const DocumentActionsInner = memo(
  function DocumentActionsInner({
    document,
    releaseId,
    releaseTitle,
    versionType,
  }: {
    document: BundleDocumentRow
    releaseId: string
    releaseTitle: string | undefined
    versionType: DocumentActionsVersionType
  }) {
    const [showDiscardDialog, setShowDiscardDialog] = useState(false)
    const [showUnpublishDialog, setShowUnpublishDialog] = useState(false)
    const {t: coreT} = useTranslation()
    const {t} = useTranslation(releasesLocaleNamespace)
    const currentUser = useCurrentUser()
    const isAlreadyUnpublished = isGoingToUnpublish(document.document)

    const publishedId = getPublishedId(document.document._id)
    const type = document.document._type
    // Permission checks address the row's own version, keyed by the scope segment of its id.
    const version = getVersionFromId(document.document._id)
    const variantId = getDocumentVersionVariantId(document.document)

    // Every row of the table checks permissions, and nobody edits the documents here: the global
    // listener keeps the table from opening a listener per row.
    const [discardVersionPermission, isDiscardVersionPermissionsLoading] =
      useDocumentPairPermissions({
        id: publishedId,
        type,
        version,
        permission: 'discardVersion',
        listener: 'global',
      })
    const [unpublishPermission, isUnpublishPermissionsLoading] = useDocumentPairPermissions({
      id: publishedId,
      type,
      version,
      permission: 'unpublish',
      listener: 'global',
    })

    const hasDiscardVersionPermission = Boolean(discardVersionPermission?.granted)
    const hasUnpublishPermission = Boolean(unpublishPermission?.granted)
    const insufficientDiscardPermissions =
      !isDiscardVersionPermissionsLoading && !hasDiscardVersionPermission
    const discardTooltipContent = insufficientDiscardPermissions ? (
      <InsufficientPermissionsMessage context="discard-changes" currentUser={currentUser} />
    ) : null

    const configuredActionIds = useConfiguredDocumentActionIds({
      schemaType: type,
      documentId: publishedId,
      versionType,
      releaseId,
    })
    const showDiscardVersion = configuredActionIds.has('discardVersion')
    const showUnpublish = configuredActionIds.has('unpublishVersion')
    const hasConfiguredMenuItems = showDiscardVersion || showUnpublish

    if (!hasConfiguredMenuItems) return null

    const unpublishMenuItemProps = {
      hasPermission: hasUnpublishPermission,
      isAlreadyUnpublished,
      isPermissionsLoading: isUnpublishPermissionsLoading,
      onClick: () => setShowUnpublishDialog(true),
    }

    return (
      <>
        <StudioCard tone="default" xstyle={layout.displayflex}>
          <MenuButton
            id="document-actions"
            button={<ContextMenuButton />}
            menu={
              <Menu>
                {showDiscardVersion && (
                  <MenuItem
                    text={coreT('release.action.discard-version')}
                    icon={CloseIcon}
                    onClick={() => setShowDiscardDialog(true)}
                    disabled={isDiscardVersionPermissionsLoading || !hasDiscardVersionPermission}
                    tooltipProps={{
                      content: discardTooltipContent,
                      disabled: !discardTooltipContent,
                    }}
                  />
                )}
                {showUnpublish && (
                  <>
                    {showDiscardVersion && <MenuDivider />}
                    <div {...stylex.props(layout.padding12PaddingBottom8)}>
                      <Text
                        as="div"
                        color="secondary"
                        hasCapsize
                        type="label"
                        xstyle={textStyles.eyebrow}
                      >
                        {t('menu.group.when-releasing')}
                      </Text>
                    </div>
                    {variantId ? (
                      <VariantUnpublishMenuItem
                        {...unpublishMenuItemProps}
                        publishedId={publishedId}
                        variantId={variantId}
                      />
                    ) : (
                      <UnpublishMenuItem
                        {...unpublishMenuItemProps}
                        isPublished={document.document.publishedDocumentExists}
                        isPublishStateResolving={false}
                      />
                    )}
                  </>
                )}
              </Menu>
            }
          />
        </StudioCard>
        {showDiscardDialog && (
          <DiscardVersionDialog
            isGoingToUnpublish={isGoingToUnpublish(document.document)}
            onClose={() => setShowDiscardDialog(false)}
            versionId={document.document._id}
            documentType={document.document._type}
            fromPerspective={releaseTitle || t('release-placeholder.title')}
          />
        )}
        {showUnpublishDialog && (
          <UnpublishVersionDialog
            onClose={() => setShowUnpublishDialog(false)}
            documentVersionId={document.document._id}
            documentType={document.document._type}
          />
        )}
      </>
    )
  },
  (prev, next) =>
    prev.document.memoKey === next.document.memoKey &&
    prev.versionType === next.versionType &&
    prev.releaseId === next.releaseId &&
    prev.releaseTitle === next.releaseTitle,
)

export const DocumentActions = memo(function GuardedDocumentActions(props: {
  document: BundleDocumentRow
  releaseId: string
  releaseTitle: string | undefined
  versionType: DocumentActionsVersionType
}) {
  const schema = useSchema()
  const type = schema.get(props.document.document._type)
  const {t} = useTranslation()
  if (!type) {
    return (
      <ContextMenuButton
        disabled
        tooltipProps={{
          content: t('document.type.not-found', {type: props.document.document._type}),
        }}
      />
    )
  }

  return <DocumentActionsInner {...props} />
})
