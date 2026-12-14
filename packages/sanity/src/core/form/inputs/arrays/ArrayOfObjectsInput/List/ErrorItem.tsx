import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {TrashIcon} from '@sanity/icons/Trash'
import * as stylex from '@stylexjs/stylex'
import {useId} from 'react'

import {Menu} from '../../../../../../ui-components/menu/Menu'
import {MenuButton} from '../../../../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../../../../ui-components/menuItem/MenuItem'
import {ContextMenuButton} from '../../../../../components/contextMenuButton/ContextMenuButton'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {type ArrayItemError} from '../../../../store/types/memberErrors'
import {RowLayout} from '../../layouts/RowLayout'
import {IncompatibleItemType} from './IncompatibleItemType'

const styles = stylex.create({
  root: {
    paddingInline: primitives['--sanity-space-1'],
  },
})

const MENU_POPOVER_PROPS = {portal: true, tone: 'default'} as const

export function ErrorItem(props: {
  member: ArrayItemError
  sortable?: boolean
  onRemove: () => void
  readOnly?: boolean
}) {
  const {member, sortable, onRemove, readOnly} = props
  const id = useId()

  const {t} = useTranslation()

  return (
    <div {...stylex.props(styles.root)}>
      <RowLayout
        dragHandle={sortable}
        readOnly={!!readOnly}
        tone="caution"
        menu={
          <MenuButton
            button={<ContextMenuButton />}
            id={`${id}-menuButton`}
            menu={
              <Menu>
                <MenuItem
                  text={t('inputs.array.action.remove-invalid-item')}
                  tone="critical"
                  icon={TrashIcon}
                  onClick={onRemove}
                />
              </Menu>
            }
            popover={MENU_POPOVER_PROPS}
          />
        }
      >
        {member.error.type === 'INVALID_ITEM_TYPE' ? (
          <IncompatibleItemType value={member.error.value} tone="caution" />
        ) : (
          <div>{t('inputs.array.error.unexpected-error', {error: member.error.type})}</div>
        )}
      </RowLayout>
    </div>
  )
}
