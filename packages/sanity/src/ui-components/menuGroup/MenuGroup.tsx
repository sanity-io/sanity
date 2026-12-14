import {Icon, type IconProps, Menu as UIMenu} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentProps, type ElementType, type ReactNode} from 'react'
import {MenuContentContext} from 'sanity/_singletons'

import {menuContent} from '../menu/Menu.css'
import {handleMenuNavigationKeys} from '../menu/menuNavigation'
import {type PopoverProps} from '../popover/Popover'
import {toneClassName, type CardTone} from '../tones/tones'
import {Tooltip, type TooltipProps} from '../tooltip/Tooltip'

/** @internal */
export type MenuGroupProps = {
  icon?: ElementType | ReactNode
  /** Where the group's rows open: only `placement` takes effect. */
  popover?: Pick<PopoverProps, 'placement'> & Omit<PopoverProps, 'content' | 'open' | 'children'>
  text?: string
  tone?: CardTone
}

function itemToneClassName(tone: CardTone | undefined): string | undefined {
  if (!tone || tone === 'default' || tone === 'primary' || tone === 'transparent') return undefined
  return `sui-tone-${tone}`
}

/**
 * Customized Sanity UI <MenuGroup> component with pre-defined layout options. A row that opens its
 * children in a submenu.
 *
 * @internal
 */
export const MenuGroup = (
  props: MenuGroupProps &
    Omit<ComponentProps<'button'>, 'as' | 'height' | 'ref' | 'tabIndex' | 'popover'> & {
      tooltipProps?: TooltipProps | null
    },
) => {
  const {children, className, icon, popover, text, tone, tooltipProps, ...rest} = props

  const group = (
    <UIMenu.Submenu>
      <UIMenu.Trigger>
        <UIMenu.Button
          {...rest}
          data-ui-menu-item=""
          className={[itemToneClassName(tone), className].filter(Boolean).join(' ') || undefined}
          start={icon ? <Icon icon={icon as IconProps['icon']} size={1} trim={true} /> : undefined}
          text={text}
        />
      </UIMenu.Trigger>
      <UIMenu.Content
        aria-label={text ?? ''}
        className={clsx(menuContent, toneClassName('default'))}
        onKeyDownCapture={handleMenuNavigationKeys}
        placement={popover?.placement}
        portal={false}
      >
        <MenuContentContext.Provider value>{children}</MenuContentContext.Provider>
      </UIMenu.Content>
    </UIMenu.Submenu>
  )

  if (tooltipProps) {
    return (
      <Tooltip content={tooltipProps?.content} {...tooltipProps}>
        {/* This div is needed to make the tooltip work in disabled menu items */}
        <div>{group}</div>
      </Tooltip>
    )
  }

  return group
}
