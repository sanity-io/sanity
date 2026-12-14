import * as stylex from '@stylexjs/stylex'
import {clsx} from 'clsx'
import {type ElementType, useMemo, type RefAttributes} from 'react'
import {PreviewCardContext} from 'sanity/_singletons'

import {StudioCard, type StudioCardProps} from '../../astryx'

const styles = stylex.create({
  // `TextWithTone` colours its text by tone. That colour has no contrast on the background of a
  // selected, pressed or active row, so in those states the text takes the card's foreground
  // instead, through this custom property.
  selected: {
    '--text-with-tone-override': 'var(--card-fg-color)',
  },
  active: {
    '--text-with-tone-override': {
      'default': null,
      ':active': 'var(--card-fg-color)',
    },
  },
  // Avoids layout jumps while previews are loading
  referenceInput: {
    minHeight: 36,
  },
})

/** @internal */
export interface PreviewCardContextValue {
  selected?: boolean
}

/**
 * The props of a `PreviewCard`: those of a `StudioCard`, which include `focusRing`, `selected`,
 * `pressed` and `xstyle`, and the attributes of the element it renders as.
 *
 * @hidden
 * @internal
 */
export type PreviewCardProps = StudioCardProps<ElementType> & RefAttributes<HTMLDivElement>

/**
 * @hidden
 * @internal */
export function PreviewCard(props: PreviewCardProps) {
  const {ref, children, className, selected, pressed, ...restProps} = props

  const value = useMemo(() => ({selected}), [selected])
  // Custom properties are not part of the style types of `xstyle`, so they go on as a class
  const overrideClassName = stylex.props(
    styles.active,
    (selected || pressed) && styles.selected,
  ).className

  return (
    <StudioCard
      data-ui="PreviewCard"
      {...restProps}
      className={clsx(overrideClassName, className)}
      pressed={pressed}
      ref={ref}
      selected={selected}
    >
      <PreviewCardContext.Provider value={value}>{children}</PreviewCardContext.Provider>
    </StudioCard>
  )
}

/**
 * A `PreviewCard` with a minimum height. It takes `forwardedAs` as well as `as`, as the styled
 * component it replaces did.
 *
 * @internal
 */
export function ReferenceInputPreviewCard(props: PreviewCardProps & {forwardedAs?: ElementType}) {
  const {forwardedAs, as, xstyle, ...restProps} = props

  return (
    <PreviewCard {...restProps} as={as ?? forwardedAs} xstyle={[styles.referenceInput, xstyle]} />
  )
}
