import {Text, type TextProps} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentPropsWithRef, type RefAttributes} from 'react'

import {type ButtonTone} from '../../../ui-components/tones/tones'
import {textWithTone} from './TextWithTone.css'

/** @internal */
export type TextWithToneProps = Omit<TextProps<'div'>, 'tone' | 'as'> & {
  tone: ButtonTone
  dimmed?: boolean
} & Omit<ComponentPropsWithRef<'div'>, keyof TextProps<'div'> | 'tone' | 'as'>

/** @internal */
export function TextWithTone(props: TextWithToneProps & RefAttributes<HTMLDivElement>) {
  const {className, ref, tone, dimmed, muted, ...rest} = props

  return (
    <Text
      data-ui="TextWithTone"
      data-dimmed={dimmed ? '' : undefined}
      data-muted={muted ? '' : undefined}
      data-tone={tone}
      muted={muted}
      ref={ref}
      {...rest}
      as="div"
      className={clsx(textWithTone, className)}
      trim={true}
    />
  )
}
