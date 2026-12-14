import {type Path} from '@sanity/types'
import {clsx} from 'clsx'
import {type CSSProperties, type ElementType, type HTMLProps, type ReactNode, useMemo} from 'react'

import {toneClassName} from '../../../../ui-components/tones/tones'
import {type Annotation, type Diff} from '../../types'
import {getAnnotationAtPath} from '../annotations/helpers'
import {useAnnotationColor} from '../annotations/hooks'
import {diffCard} from './DiffCard.css'
import {DiffTooltip} from './DiffTooltip'

/** @internal */
export interface DiffCardProps {
  annotation?: Annotation
  as?: ElementType | keyof React.JSX.IntrinsicElements
  diff?: Diff
  disableHoverEffect?: boolean
  path?: Path | string
  tooltip?: {description?: ReactNode} | boolean
}

const EMPTY_PATH: Path = []

/** @internal */
export function DiffCard(props: DiffCardProps & Omit<HTMLProps<HTMLElement>, 'as' | 'height'>) {
  const {
    ref,
    annotation: annotationProp,
    as = 'div',
    children,
    className,
    diff,
    disableHoverEffect,
    path = EMPTY_PATH,
    style,
    tooltip,
    ...restProps
  } = props

  const annotation = useMemo(
    () => annotationProp || getAnnotationAtPath(diff!, path),
    [annotationProp, diff, path],
  )

  const color = useAnnotationColor(annotation)

  const Component: ElementType = as

  const element = (
    <Component
      {...restProps}
      className={clsx(toneClassName('default'), diffCard, className)}
      data-hover={disableHoverEffect || !annotation ? undefined : ''}
      data-ui="diff-card"
      ref={ref}
      // The annotation colour reaches the card as custom properties, so the release review can override it
      style={
        {
          ...style,
          '--diff-card-bg': color.background,
          '--diff-card-fg': color.text,
        } as CSSProperties
      }
    >
      {children}
    </Component>
  )

  if (tooltip && annotation) {
    return (
      <DiffTooltip
        annotations={[annotation]}
        description={tooltip && typeof tooltip === 'object' && tooltip.description}
      >
        {element}
      </DiffTooltip>
    )
  }

  return element
}
