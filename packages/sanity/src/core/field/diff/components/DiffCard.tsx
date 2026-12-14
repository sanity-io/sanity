import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {type Path} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type ElementType, type HTMLProps, type ReactNode, useMemo} from 'react'

import {Card} from '../../../../kit'
import {type Annotation, type Diff} from '../../types'
import {getAnnotationAtPath} from '../annotations/helpers'
import {useAnnotationColor} from '../annotations/hooks'
import {DiffTooltip} from './DiffTooltip'
import {fromToMarker} from './FromTo.stylex'

/** @internal */
export interface DiffCardProps {
  annotation?: Annotation
  as?: ElementType | keyof React.JSX.IntrinsicElements
  diff?: Diff
  disableHoverEffect?: boolean
  path?: Path | string
  tooltip?: {description?: ReactNode} | boolean
  /** StyleX styles from the caller, applied after the card's own. */
  xstyle?: stylex.StyleXStyles
}

const styles = stylex.create({
  card: {
    '--diff-card-radius': primitives['--sanity-radius-2'],
    'maxWidth': '100%',
    'position': 'relative',
    'zIndex': 1,
  },
  noDecoration: {
    textDecorationLine: 'none',
  },
  // The underline is a pseudo-element hung under the card, shown while the card, or the `FromTo`
  // layout around it, is hovered
  hover: {
    'borderBottomLeftRadius': {
      'default': primitives['--sanity-radius-2'],
      ':hover': 0,
      [stylex.when.ancestor(':hover', fromToMarker)]: 0,
    },
    'borderBottomRightRadius': {
      'default': primitives['--sanity-radius-2'],
      ':hover': 0,
      [stylex.when.ancestor(':hover', fromToMarker)]: 0,
    },
    '::after': {
      content: '""',
      display: 'block',
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: {
        'default': 0,
        ':hover': -3,
        [stylex.when.ancestor(':hover', fromToMarker)]: -3,
      },
      borderBottomWidth: {
        'default': 0,
        ':hover': 2,
        [stylex.when.ancestor(':hover', fromToMarker)]: 2,
      },
      borderBottomStyle: 'solid',
      borderBottomColor: 'currentColor',
      borderBottomLeftRadius: primitives['--sanity-radius-2'],
      borderBottomRightRadius: primitives['--sanity-radius-2'],
    },
  },
  annotation: (backgroundColor: string, color: string) => ({backgroundColor, color}),
})

const EMPTY_PATH: Path = []

/** @internal */
export function DiffCard(
  props: DiffCardProps & Omit<HTMLProps<HTMLElement>, 'as' | 'height' | 'width'>,
) {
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
    xstyle,
    ...restProps
  } = props

  const annotation = useMemo(
    () => annotationProp || getAnnotationAtPath(diff!, path),
    [annotationProp, diff, path],
  )

  const color = useAnnotationColor(annotation)

  const element = (
    <Card
      {...restProps}
      as={as}
      className={className}
      data-hover={disableHoverEffect || !annotation ? undefined : ''}
      data-ui="diff-card"
      ref={ref}
      radius={2}
      style={style}
      // The annotation colour is set on the card itself, so that a parent can override it
      xstyle={[
        styles.card,
        as !== 'del' && styles.noDecoration,
        !disableHoverEffect && annotation && styles.hover,
        styles.annotation(color.background, color.text),
        xstyle,
      ]}
    >
      {children}
    </Card>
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
