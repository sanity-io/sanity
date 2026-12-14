import {type HTMLProps} from 'react'
import {type IntentLinkProps, useIntentLink} from 'sanity/router'

import {Button, type ButtonProps} from '../../ui-components/button/Button'

type IntentButtonProps = IntentLinkProps &
  ButtonProps &
  Omit<HTMLProps<HTMLButtonElement>, 'ref' | 'size' | 'as'>

/**
 * @hidden
 * @beta
 */
export function IntentButton(props: IntentButtonProps) {
  // The disabled state renders a plain button announced as a disabled link, so the IntentLink-only
  // props must not reach the DOM.
  const {intent, params, replace, searchParams, ...buttonProps} = props

  return buttonProps.disabled ? (
    <Button {...buttonProps} role="link" aria-disabled="true" />
  ) : (
    <EnabledIntentButton
      {...buttonProps}
      intent={intent}
      params={params}
      replace={replace}
      searchParams={searchParams}
    />
  )
}

function EnabledIntentButton(props: IntentButtonProps) {
  const {intent, params, replace, searchParams, onClick, target, ...buttonProps} = props
  const link = useIntentLink({
    intent,
    onClick: onClick as React.MouseEventHandler<HTMLElement> | undefined,
    params,
    replace,
    searchParams,
    target,
  })

  return <Button {...buttonProps} href={link.href} onClick={link.onClick} target={target} />
}
