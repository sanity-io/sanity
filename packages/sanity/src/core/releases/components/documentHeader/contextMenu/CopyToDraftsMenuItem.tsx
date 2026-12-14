import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import * as stylex from '@stylexjs/stylex'
import {memo} from 'react'

import {MenuItem} from '../../../../../ui-components/menuItem/MenuItem'
import {useSchema} from '../../../../hooks/useSchema'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useWorkspace} from '../../../../studio/workspace'
import {type CopyToDraftsOptions} from '../../../hooks/useCopyToDrafts'
import {LATEST} from '../../../util/const'
import {ReleaseAvatar} from '../../ReleaseAvatar'

const layout = stylex.create({
  boxLayout: {paddingInline: 8, flexBasis: 'auto', flexGrow: 0, flexShrink: 0},
})

interface CopyToDraftsMenuItemProps {
  documentType: string
  fromRelease: string
  onClick: (options: CopyToDraftsOptions) => Promise<void>
}

/**
 * Copy version to draft option shown as long as document type supports drafts (not live edit),
 * so long as draft mode is enabled in project, and the selected version is not draft
 */
export const useHasCopyToDraftOption = (documentType: string, fromRelease: string) => {
  const {document} = useWorkspace()
  const schema = useSchema()

  const schemaType = schema.get(documentType)
  const isLiveEdit = schemaType?.liveEdit

  const isDraftModelEnabled = document?.drafts?.enabled
  const shouldShowDraftsOption =
    isDraftModelEnabled && fromRelease !== 'draft' && fromRelease !== 'published' && !isLiveEdit

  return shouldShowDraftsOption
}

export const CopyToDraftsMenuItem = memo(function CopyToDraftsMenuItem(
  props: CopyToDraftsMenuItemProps,
) {
  const {documentType, fromRelease, onClick} = props
  const {t} = useTranslation()
  const shouldShowDraftsOption = useHasCopyToDraftOption(documentType, fromRelease)

  if (!shouldShowDraftsOption) {
    return null
  }

  return (
    <MenuItem
      as="a"
      onClick={() => void onClick({shouldConfirmDraftDiscard: true})}
      data-testid="copy-to-drafts-menu-item"
      renderMenuItem={() => (
        <HStack align="center" gap={3}>
          <div {...stylex.props(layout.boxLayout)}>
            <ReleaseAvatar padding={0} release={LATEST} />
          </div>
          <Text as="div" hasCapsize type="supporting" weight="medium" color="inherit">
            {t('release.chip.draft')}
          </Text>
        </HStack>
      )}
    />
  )
})
