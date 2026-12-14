import {Box, type LayoutProps} from '@sanity/ui'
import {clsx} from 'clsx'
import {type HTMLAttributes, type Ref, useMemo} from 'react'
import {PreviewCardContext} from 'sanity/_singletons'

import {
  SelectableCard,
  type SelectableCardProps,
} from '../../../ui-components/selectableCard/SelectableCard'
import {selectableCard} from '../../../ui-components/selectableCard/SelectableCard.css'
import {toneClassName} from '../../../ui-components/tones/tones'
import {previewCard, referenceInputPreviewCard, staticPreviewCardState} from './PreviewCard.css'

/** @internal */
export interface PreviewCardContextValue {
  selected?: boolean
}

/**
 * The props of `PreviewCard`: those of an interactive surface, `SelectableCard`, with the
 * handlers and the ref of any element, and the props of the link component `as` names.
 *
 * @hidden
 * @internal
 */
export type PreviewCardProps = Omit<
  SelectableCardProps,
  keyof HTMLAttributes<HTMLElement> | 'ref' | 'disabled' | keyof LayoutProps | 'type'
> &
  Omit<LayoutProps, 'tone'> &
  Omit<HTMLAttributes<HTMLElement>, keyof LayoutProps> & {
    disabled?: boolean
    ref?: Ref<HTMLElement>
    tone?: SelectableCardProps['tone']
    type?: SelectableCardProps['type']
  } & {[prop: string]: unknown}

/**
 * @hidden
 * @internal */
export function PreviewCard(props: PreviewCardProps) {
  const {children, className, selected, as, ...restProps} = props

  const value = useMemo(() => ({selected}), [selected])

  const content = (
    <PreviewCardContext.Provider value={value}>{children}</PreviewCardContext.Provider>
  )

  if (!as || as === 'div') {
    const {
      tone = 'default',
      muted,
      pressed,
      type: _type,
      __unstable_focusRing: _focusRing,
      display: _display,
      flex,
      width,
      ...boxProps
    } = restProps
    return (
      <Box
        data-ui="PreviewCard"
        {...(flex === undefined ? undefined : {flexBasis: '0%', flexGrow: flex, flexShrink: 1})}
        {...(boxProps as object)}
        className={clsx(
          tone !== 'inherit' && toneClassName(tone, {muted}),
          (selected || pressed) && [selectableCard, staticPreviewCardState],
          previewCard,
          className,
        )}
        data-tone={selected || pressed ? (tone === 'inherit' ? 'default' : tone) : undefined}
        data-pressed={pressed ? '' : undefined}
        data-selected={selected ? '' : undefined}
        width={(Array.isArray(width) ? width[0] : width) ?? undefined}
      >
        {content}
      </Box>
    )
  }

  return (
    <SelectableCard
      data-ui="PreviewCard"
      {...(restProps as object)}
      as={as}
      className={clsx(previewCard, className)}
      selected={selected}
    >
      {content}
    </SelectableCard>
  )
}

/**
 * A `PreviewCard` that keeps its height while the preview inside is loading.
 *
 * @internal
 */
export function ReferenceInputPreviewCard(props: PreviewCardProps) {
  const {className, ...rest} = props
  return <PreviewCard {...rest} className={clsx(referenceInputPreviewCard, className)} />
}
