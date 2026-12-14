import * as stylex from '@stylexjs/stylex'
import {type ElementType, type HTMLProps, useMemo, type RefAttributes} from 'react'
import {PreviewCardContext} from 'sanity/_singletons'

import {Card, type CardProps} from '../../../kit'
import {previewCardMarker} from './PreviewCard.stylex'

const styles = stylex.create({
  // this is a hack to avoid layout jumps while previews are loading
  // there's probably better ways of solving this
  referenceInput: {minHeight: 36},
})

/** @internal */
export interface PreviewCardContextValue {
  selected?: boolean
}

type PreviewCardProps = CardProps<ElementType> &
  Omit<HTMLProps<HTMLDivElement>, 'as' | 'height' | 'ref'> &
  RefAttributes<HTMLDivElement>

/**
 * `TextWithTone` uses its own logic to set its colour, and takes the card's colour instead while
 * the card is selected, pressed or active (see `PreviewCard.stylex.ts`).
 *
 * @hidden
 * @internal */
export function PreviewCard(props: PreviewCardProps) {
  const {ref, children, selected, xstyle, ...restProps} = props

  const value = useMemo(() => ({selected}), [selected])

  return (
    <Card
      data-ui="PreviewCard"
      {...restProps}
      ref={ref}
      selected={selected}
      xstyle={[previewCardMarker, xstyle]}
    >
      <PreviewCardContext.Provider value={value}>{children}</PreviewCardContext.Provider>
    </Card>
  )
}

/**
 * A `PreviewCard` that keeps its height while its preview loads.
 *
 * @internal
 */
export function ReferenceInputPreviewCard(props: PreviewCardProps) {
  const {xstyle, ...restProps} = props
  return <PreviewCard {...restProps} xstyle={[styles.referenceInput, xstyle]} />
}
