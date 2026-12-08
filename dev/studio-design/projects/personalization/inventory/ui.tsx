// Stand-ins for the Studio's internal UI components (packages/sanity/src/ui-components), which the
// old studio imported from core's source. The design studio uses public entries only (check.mts
// Rule 4), so these draw the same controls with @sanity/ui, taking the props the ported code passes.

import {Button as UiButton, type ButtonProps as UiButtonProps, Dialog as UiDialog} from '@sanity/ui'
import {
  MenuButton as UiMenuButton,
  type MenuButtonProps as UiMenuButtonProps,
  MenuItem as UiMenuItem,
  type MenuItemProps as UiMenuItemProps,
} from '@sanity/ui/menu'
import {Tooltip} from '@sanity/ui/tooltip'
import {type ComponentProps, type ReactNode, type SVGProps} from 'react'

type ButtonProps = Omit<UiButtonProps, 'as'> &
  Omit<ComponentProps<'button'>, 'ref' | 'type' | 'children'> & {
    tooltipProps?: {content?: ReactNode} | null
  }

/** Core's Button: small text and padding by default, an optional tooltip. */
export function Button({tooltipProps, fontSize = 1, padding = 2, ...props}: ButtonProps) {
  const button = <UiButton fontSize={fontSize} padding={padding} {...props} />
  return tooltipProps?.content ? (
    <Tooltip content={tooltipProps.content} portal>
      {button}
    </Tooltip>
  ) : (
    button
  )
}

/** Core's Dialog: the header and the body; core's footer buttons are not used by the ported code. */
export function Dialog(props: ComponentProps<typeof UiDialog>) {
  return <UiDialog animate {...props} />
}

/** Core's MenuButton: the menu in a portal, placed under the button. */
export function MenuButton(props: UiMenuButtonProps) {
  return (
    <UiMenuButton {...props} popover={{portal: true, placement: 'bottom-end', ...props.popover}} />
  )
}

/** Core's MenuItem: small text and padding. */
export function MenuItem(props: UiMenuItemProps & Omit<ComponentProps<'button'>, 'ref'>) {
  return <UiMenuItem fontSize={1} padding={3} {...props} />
}

/** The Studio's temporary icons (core/components/temporary-icons), drawn inline. */
function Glyph(props: SVGProps<SVGSVGElement> & {children: ReactNode}) {
  const {children, ...rest} = props
  return (
    <svg
      data-sanity-icon
      fill="none"
      height="1em"
      viewBox="0 0 25 25"
      width="1em"
      xmlns="http://www.w3.org/2000/svg"
      {...rest}
    >
      {children}
    </svg>
  )
}

export function RhombusIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Glyph {...props}>
      <path
        d="M12.8677 8.70769C12.6646 8.50462 12.3354 8.50462 12.1323 8.70769L8.70769 12.1323C8.50462 12.3354 8.50462 12.6646 8.70769 12.8677L12.1323 16.2923C12.3354 16.4954 12.6646 16.4954 12.8677 16.2923L16.2923 12.8677C16.4954 12.6646 16.4954 12.3354 16.2923 12.1323L12.8677 8.70769Z"
        fill="currentColor"
      />
    </Glyph>
  )
}

export function RingIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Glyph {...props}>
      <circle cx={12.5} cy={12.5} r={2.9} stroke="currentColor" strokeWidth={1.2} />
    </Glyph>
  )
}

export function CircleSmallIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Glyph {...props}>
      <circle cx={12.5} cy={12.5} r={3.5} fill="currentColor" />
    </Glyph>
  )
}
