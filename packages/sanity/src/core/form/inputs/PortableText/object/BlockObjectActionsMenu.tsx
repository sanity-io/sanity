import {HStack} from '@astryxdesign/core/HStack'
import {EditIcon} from '@sanity/icons/Edit'
import {EllipsisHorizontalIcon} from '@sanity/icons/EllipsisHorizontal'
import {EyeOpenIcon} from '@sanity/icons/EyeOpen'
import {LinkIcon} from '@sanity/icons/Link'
import {TrashIcon} from '@sanity/icons/Trash'
import {isReference, type PortableTextBlock} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type MouseEvent, type PropsWithChildren, useCallback, useEffect, useId, useRef} from 'react'
import {IntentLink} from 'sanity/router'

import {Button} from '../../../../../ui-components/button/Button'
import {Menu} from '../../../../../ui-components/menu/Menu'
import {MenuButton, type MenuButtonProps} from '../../../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../../../ui-components/menuItem/MenuItem'
import {useGlobalKeyDown} from '../../../../astryx'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'

const styles = stylex.create({
  grow: {
    minHeight: 0,
    minWidth: 0,
    flexBasis: '0%',
    flexGrow: 1,
  },
})

interface BlockObjectActionsMenuProps extends PropsWithChildren {
  focused: boolean
  isOpen?: boolean
  onOpen: () => void
  onRemove: () => void
  readOnly?: boolean
  value: PortableTextBlock
}

const POPOVER_PROPS: MenuButtonProps['popover'] = {
  constrainSize: true,
  placement: 'bottom',
  portal: 'default',
  tone: 'default',
}

export function BlockObjectActionsMenu(props: BlockObjectActionsMenuProps): React.JSX.Element {
  const {children, focused, isOpen, onOpen, onRemove, readOnly, value} = props
  const {t} = useTranslation()
  const menuButtonId = useId()
  const menuButton = useRef<HTMLButtonElement | null>(null)
  const isTabbing = useRef<boolean>(false)

  useEffect(() => {
    if (isOpen) {
      isTabbing.current = false
    }
  }, [isOpen])

  // Go to menu when tabbed to
  useGlobalKeyDown(
    useCallback(
      (event) => {
        if (!focused) {
          return
        }
        if (event.key === 'Tab') {
          if (menuButton.current && !isTabbing.current && !isOpen) {
            event.preventDefault()
            event.stopPropagation()
            menuButton.current.focus()
            isTabbing.current = true
          }
        }
      },
      [focused, isOpen],
    ),
  )

  const handleDelete = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      event.preventDefault()
      event.stopPropagation()
      onRemove()
    },
    [onRemove],
  )

  return (
    <HStack>
      <div {...stylex.props(styles.grow)}>{children}</div>
      <div>
        <MenuButton
          button={
            <Button
              aria-label={t('inputs.portable-text.block.open-menu-aria-label')}
              icon={EllipsisHorizontalIcon}
              mode="bleed"
              paddingY={3}
              tabIndex={focused ? 0 : 1}
              tooltipProps={{content: t('inputs.portable-text.block.open-menu-aria-label')}}
            />
          }
          ref={menuButton}
          id={menuButtonId}
          menu={
            <Menu>
              <>
                {isReference(value) && !!value._ref && (
                  <MenuItem
                    as={IntentLink}
                    data-as="a"
                    icon={LinkIcon}
                    intent="edit"
                    params={{id: value._ref}}
                    text={t('inputs.portable-text.block.open-reference')}
                  />
                )}

                {readOnly && (
                  <MenuItem
                    icon={EyeOpenIcon}
                    onClick={onOpen}
                    text={t('inputs.portable-text.block.view')}
                  />
                )}
                {!readOnly && (
                  <>
                    <MenuItem
                      icon={EditIcon}
                      onClick={onOpen}
                      text={t('inputs.portable-text.block.edit')}
                    />
                    <MenuItem
                      icon={TrashIcon}
                      onClick={handleDelete}
                      text={t('inputs.portable-text.block.remove')}
                      tone="critical"
                    />
                  </>
                )}
              </>
            </Menu>
          }
          popover={POPOVER_PROPS}
        />
      </div>
    </HStack>
  )
}
