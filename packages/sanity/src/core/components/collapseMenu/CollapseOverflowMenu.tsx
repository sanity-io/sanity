import {Fragment, type RefAttributes, useId} from 'react'

import {Menu} from '../../../ui-components/menu/Menu'
import {MenuDivider} from '../../../ui-components/menu/MenuDivider'
import {MenuButton, type MenuButtonProps} from '../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../ui-components/menuItem/MenuItem'
import {type CollapseMenuProps} from './CollapseMenu'

const MENU_BUTTON_POPOVER_PROPS: MenuButtonProps['popover'] = {
  portal: true,
  constrainSize: true,
}

export function CollapseOverflowMenu(
  props: Pick<
    CollapseMenuProps,
    'disableRestoreFocusOnClose' | 'menuButtonProps' | 'onMenuClose'
  > & {
    menuOptions: React.JSX.Element[]
    menuButton: React.JSX.Element
  } & RefAttributes<HTMLButtonElement>,
) {
  const {
    ref: forwardedRef,
    disableRestoreFocusOnClose,
    menuButton,
    menuButtonProps,
    menuOptions,
    onMenuClose,
  } = props
  // The id names the anchor of the menu, so every overflow menu on a page needs its own
  const id = useId()

  return (
    <MenuButton
      __unstable_disableRestoreFocusOnClose={disableRestoreFocusOnClose}
      id={`menu-button-${id}`}
      ref={forwardedRef}
      onClose={onMenuClose}
      popover={MENU_BUTTON_POPOVER_PROPS}
      {...menuButtonProps}
      button={menuButton}
      menu={
        <Menu>
          {menuOptions.map((c, index) => {
            const {
              // oxlint-disable-next-line no-unused-vars
              collapsedProps,
              // oxlint-disable-next-line no-unused-vars
              expandedProps,
              // oxlint-disable-next-line no-unused-vars
              tooltipProps,
              // oxlint-disable-next-line no-unused-vars
              tooltipText,
              dividerBefore,
              // oxlint-disable-next-line no-unused-vars
              fontSize,
              // oxlint-disable-next-line no-unused-vars
              padding,
              text,
              icon,
              selected,
              ...rest
            } = c.props

            return (
              <Fragment key={c.key}>
                {dividerBefore && index !== 0 && <MenuDivider />}
                <MenuItem
                  text={text}
                  icon={icon}
                  pressed={selected}
                  aria-pressed={selected}
                  {...rest}
                />
              </Fragment>
            )
          })}
        </Menu>
      }
    />
  )
}
