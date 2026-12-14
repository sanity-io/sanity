import {CheckmarkCircleIcon} from '@sanity/icons/CheckmarkCircle'
import {EditIcon} from '@sanity/icons/Edit'
import {LinkIcon} from '@sanity/icons/Link'
import {TrashIcon} from '@sanity/icons/Trash'
import {UndoIcon} from '@sanity/icons/Undo'
import {Flex} from '@sanity/ui'
import {clsx} from 'clsx'

import {Button} from '../../../../ui-components/button/Button'
import {Menu} from '../../../../ui-components/menu/Menu'
import {MenuDivider} from '../../../../ui-components/menu/MenuDivider'
import {MenuButton, type MenuButtonProps} from '../../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../../ui-components/menuItem/MenuItem'
import {toneClassName} from '../../../../ui-components/tones/tones'
import {TooltipDelayGroupProvider} from '../../../../ui-components/tooltipDelayGroupProvider/TooltipDelayGroupProvider'
import {ContextMenuButton} from '../../../components/contextMenuButton/ContextMenuButton'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {type TFunction} from '../../../i18n/types'
import {COMMENT_REACTION_OPTIONS} from '../../constants'
import {commentsLocaleNamespace} from '../../i18n'
import {type CommentReactionOption, type CommentStatus, type CommentsUIMode} from '../../types'
import {ReactionIcon} from '../icons/ReactionIcon'
import {CommentReactionsMenuButton} from '../reactions/CommentReactionsMenuButton'
import {floatingCard} from './CommentsListItemContextMenu.css'

const renderMenuButton = ({
  open,
  tooltipContent,
  t,
}: {
  open: boolean
  tooltipContent: string
  t: TFunction
}) => (
  <Button
    aria-label={t('list-item.context-menu-add-reaction-aria-label')}
    icon={ReactionIcon}
    mode="bleed"
    selected={open}
    tooltipProps={{content: tooltipContent}}
  />
)

const POPOVER_PROPS: MenuButtonProps['popover'] = {
  placement: 'bottom-end',
}

interface CommentsListItemContextMenuProps {
  canDelete: boolean | undefined
  canEdit: boolean | undefined
  isParent: boolean | undefined
  mode: CommentsUIMode
  onCopyLink?: () => void
  onDeleteStart?: () => void
  onEditStart?: () => void
  onMenuClose?: () => void
  onMenuOpen?: () => void
  onReactionSelect?: (option: CommentReactionOption) => void
  onStatusChange?: () => void
  readOnly?: boolean
  status: CommentStatus
}

export function CommentsListItemContextMenu(props: CommentsListItemContextMenuProps) {
  const {
    canDelete,
    canEdit,
    isParent,
    mode,
    onCopyLink,
    onDeleteStart,
    onEditStart,
    onMenuClose,
    onMenuOpen,
    onReactionSelect,
    onStatusChange,
    readOnly,
    status,
  } = props

  const showMenuButton = Boolean(onCopyLink || onDeleteStart || onEditStart)

  const {t} = useTranslation(commentsLocaleNamespace)

  const hasContextMenuOptions = Boolean(canDelete || canEdit || onCopyLink)
  return (
    <TooltipDelayGroupProvider>
      <Flex>
        <Flex
          className={clsx(toneClassName('default'), floatingCard)}
          shadow={2}
          padding={1}
          radius={2}
        >
          {onReactionSelect && (
            <CommentReactionsMenuButton
              mode={mode}
              onMenuClose={onMenuClose}
              onMenuOpen={onMenuOpen}
              onSelect={onReactionSelect}
              options={COMMENT_REACTION_OPTIONS}
              readOnly={readOnly}
              renderMenuButton={renderMenuButton}
            />
          )}

          {isParent && onStatusChange && (
            <Button
              aria-label={
                status === 'open'
                  ? t('list-item.resolved-tooltip-aria-label')
                  : t('list-item.re-open-resolved-aria-label')
              }
              data-testid="comments-list-item-status-button"
              disabled={readOnly}
              icon={status === 'open' ? CheckmarkCircleIcon : UndoIcon}
              mode="bleed"
              onClick={onStatusChange}
              tooltipProps={{
                content:
                  status === 'open'
                    ? t('list-item.resolved-tooltip-content')
                    : t('list-item.re-open-resolved'),
              }}
            />
          )}

          {hasContextMenuOptions && (
            <MenuButton
              id="comment-actions-menu"
              button={
                <ContextMenuButton
                  aria-label={t('list-item.open-menu-aria-label')}
                  disabled={readOnly}
                  hidden={!showMenuButton}
                />
              }
              onOpen={onMenuOpen}
              onClose={onMenuClose}
              menu={
                <Menu>
                  <MenuItem
                    hidden={!canEdit}
                    icon={EditIcon}
                    onClick={onEditStart}
                    text={t('list-item.edit-comment')}
                    tooltipProps={
                      mode === 'upsell' ? {content: t('list-item.edit-comment-upsell')} : undefined
                    }
                    disabled={mode === 'upsell'}
                  />

                  <MenuItem
                    hidden={!canDelete}
                    icon={TrashIcon}
                    onClick={onDeleteStart}
                    text={t('list-item.delete-comment')}
                    tone="critical"
                  />

                  {onCopyLink && <MenuDivider hidden={!canDelete && !canEdit} />}

                  <MenuItem
                    hidden={!onCopyLink}
                    icon={LinkIcon}
                    onClick={onCopyLink}
                    text={t('list-item.copy-link')}
                  />
                </Menu>
              }
              popover={POPOVER_PROPS}
            />
          )}
        </Flex>
      </Flex>
    </TooltipDelayGroupProvider>
  )
}
