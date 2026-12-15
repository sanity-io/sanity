import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {Text} from '../../../../ui-kit'
import {mediaSpan, rootSpan, textSpan} from './InlinePreview.css'

export function RootSpan(props: ComponentProps<'span'>) {
  return <span {...props} className={clsx(rootSpan, props.className)} />
}

export function MediaSpan(props: ComponentProps<'span'>) {
  return <span {...props} className={clsx(mediaSpan, props.className)} />
}

export function TextSpan(props: ComponentProps<typeof Text>) {
  return <Text as="span" {...props} className={clsx(textSpan, props.className)} />
}
