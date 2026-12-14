import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type Path} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type CSSProperties, type ElementType, type HTMLProps, type ReactNode, useMemo} from 'react'

import {StudioCard} from '../../../astryx'
import {type Annotation, type Diff} from '../../types'
import {getAnnotationAtPath} from '../annotations/helpers'
import {useAnnotationColor} from '../annotations/hooks'
import {DiffTooltip} from './DiffTooltip'

/** @internal */
export interface DiffCardProps {
  annotation?: Annotation
  as?: ElementType | keyof React.JSX.IntrinsicElements
  diff?: Diff
  disableHoverEffect?: boolean
  path?: Path | string
  tooltip?: {description?: ReactNode} | boolean
  /** StyleX styles, applied after the styles of the card itself. */
  xstyle?: stylex.StyleXStyles
}

const RADIUS = primitives['--sanity-radius-2']

const styles = stylex.create({
  root: {
    borderRadius: RADIUS,
    maxWidth: '100%',
    position: 'relative',
    zIndex: 1,
  },
  // `ins` and `del` carry the diff's own text decoration (`del` keeps its line-through)
  notDel: {
    textDecoration: 'none',
  },
  annotation: {
    backgroundColor: 'var(--diff-card-bg-color)',
    color: 'var(--diff-card-fg-color)',
  },
  // The underline that shows which annotation a change belongs to, on the hovered card, or on every
  // card of a hovered `FromTo`. The conditions set custom properties, as a pseudo-element can not
  // take a condition of its own.
  hover: {
    '--diff-card-underline-bottom': {
      'default': '0px',
      ':hover': '-3px',
      [stylex.when.ancestor(':is([data-from-to-layout]:hover)')]: '-3px',
    },
    '--diff-card-underline-radius': {
      'default': '0px',
      ':hover': RADIUS,
      [stylex.when.ancestor(':is([data-from-to-layout]:hover)')]: RADIUS,
    },
    '--diff-card-underline-width': {
      'default': '0px',
      ':hover': '2px',
      [stylex.when.ancestor(':is([data-from-to-layout]:hover)')]: '2px',
    },
    '::after': {
      borderBottomColor: 'currentColor',
      borderBottomLeftRadius: 'var(--diff-card-underline-radius)',
      borderBottomRightRadius: 'var(--diff-card-underline-radius)',
      borderBottomStyle: 'solid',
      borderBottomWidth: 'var(--diff-card-underline-width)',
      bottom: 'var(--diff-card-underline-bottom)',
      content: '""',
      display: 'block',
      left: 0,
      position: 'absolute',
      right: 0,
    },
    'borderBottomLeftRadius': {
      'default': null,
      ':hover': 0,
      [stylex.when.ancestor(':is([data-from-to-layout]:hover)')]: 0,
    },
    'borderBottomRightRadius': {
      'default': null,
      ':hover': 0,
      [stylex.when.ancestor(':is([data-from-to-layout]:hover)')]: 0,
    },
  },
})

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
    style = {},
    tooltip,
    xstyle,
    ...restProps
  } = props

  const annotation = useMemo(
    () => annotationProp || getAnnotationAtPath(diff!, path),
    [annotationProp, diff, path],
  )

  const color = useAnnotationColor(annotation)
  const hasHover = !disableHoverEffect && Boolean(annotation)

  const element = (
    <StudioCard
      {...restProps}
      as={as}
      className={className}
      data-hover={hasHover ? '' : undefined}
      data-ui="diff-card"
      ref={ref}
      xstyle={[
        styles.root,
        as !== 'del' && styles.notDel,
        styles.annotation,
        hasHover && styles.hover,
        xstyle,
      ]}
      style={
        {
          '--diff-card-bg-color': color.background,
          '--diff-card-fg-color': color.text,
          ...style,
        } as CSSProperties
      }
    >
      {children}
    </StudioCard>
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
