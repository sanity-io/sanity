import {clsx} from 'clsx'
import {type ComponentPropsWithRef, lazy, Suspense} from 'react'

import {marginDefs, type MarginProps, type Responsive} from '../../props'
import {codeSize} from '../fontSize.css'
import {resolveKitProps} from '../resolveKitProps'
import {type CodeSize, type FontWeight} from '../types'
import {
  codeBase,
  codeSyntax,
  codeWeight,
  color as colorClasses,
  trim as trimClass,
} from '../typography.css'

const LazyRefractor = lazy(() => import('./LazyRefractor'))

const defs = {size: codeSize, ...marginDefs}

interface CodeBaseProps extends MarginProps {
  /** Syntax highlighting with `react-refractor`, when that language is registered */
  language?: string
  muted?: boolean
  size?: Responsive<CodeSize>
  trim?: boolean
  weight?: FontWeight
}

/** @public */
export type CodeProps =
  | (CodeBaseProps & {
      /** Renders a `span` instead of a `pre` */
      inline?: false
    } & Omit<ComponentPropsWithRef<'pre'>, keyof CodeBaseProps>)
  | (CodeBaseProps & {inline: true} & Omit<ComponentPropsWithRef<'span'>, keyof CodeBaseProps>)

/**
 * Inline code, or a block of code in a `pre`.
 * @public
 */
export function Code({
  children,
  inline,
  language,
  muted,
  size = 2,
  trim,
  weight = 'regular',
  ...props
}: CodeProps) {
  const {className, rest, style} = resolveKitProps({...props, size}, defs)
  const Component = inline ? 'span' : 'pre'

  return (
    <Component
      data-ui="Code"
      data-size={Array.isArray(size) ? size.join(',') : size}
      data-muted={muted ? '' : undefined}
      data-trim={trim ? '' : undefined}
      data-language={language}
      {...rest}
      className={clsx(
        codeBase,
        codeSyntax,
        codeWeight[weight],
        muted ? colorClasses.muted : colorClasses.codeFg,
        trim && trimClass,
        className,
      )}
      style={style}
    >
      {language && typeof children === 'string' ? (
        <Suspense fallback={<code>{children}</code>}>
          <LazyRefractor language={language} value={children} />
        </Suspense>
      ) : (
        <code>{children}</code>
      )}
    </Component>
  )
}
