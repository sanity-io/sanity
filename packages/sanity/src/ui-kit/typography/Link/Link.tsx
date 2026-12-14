import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {link, plain, underlined} from './Link.css'

/** @public */
export interface LinkProps extends ComponentProps<'a'> {
  /** Sets `target="_blank"` and `rel="noopener noreferrer"` */
  openInNewTab?: boolean
  /** Underlines the link; without it the underline shows on hover. Defaults to `true`. */
  underlined?: boolean
}

/**
 * A navigational link, in the color of the nearest Card's links.
 * @public
 */
export function Link({
  children,
  className,
  openInNewTab,
  underlined: isUnderlined = true,
  ...props
}: LinkProps) {
  return (
    <a
      data-ui="Link"
      data-underlined={isUnderlined ? '' : undefined}
      {...(openInNewTab ? {target: '_blank', rel: 'noopener noreferrer'} : {})}
      {...props}
      className={clsx(link, isUnderlined ? underlined : plain, className)}
    >
      {children}
    </a>
  )
}
