import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {body} from './Body.css'

// The end of the mask fades in over the last 2% of the scroll, which needs the colour registered
// to animate. A registration can't be written in a `css()` call, and the page can only register a
// name once.
if (typeof CSS !== 'undefined' && 'registerProperty' in CSS) {
  try {
    CSS.registerProperty({
      name: '--end-mask-color',
      syntax: '<color>',
      inherits: false,
      initialValue: '#000',
    })
  } catch {
    // Already registered, as when two copies of the studio share a page
  }
}

export function Body(props: ComponentProps<'div'>) {
  const {className, ...rest} = props
  return <div {...rest} className={clsx(body, className)} />
}
