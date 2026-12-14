import {HStack} from '@astryxdesign/core/HStack'
import {Skeleton} from '@astryxdesign/core/Skeleton'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {StudioCard} from '../../../astryx'
import {PREVIEW_SIZES} from '../../../components/previews/constants'
import {TEXT_STYLE_PADDING} from './text/constants'
import {type BlockPadding, paddingStyle} from './text/spacing'

const styles = stylex.create({
  row: {
    minHeight: 0,
    minWidth: 0,
    display: 'flex',
    marginBlock: primitives['--sanity-space-3'],
    paddingBottom: primitives['--sanity-space-1'],
  },
  grow: {
    minHeight: 0,
    minWidth: 0,
    flexBasis: '0%',
    flexGrow: 1,
  },
})

// The skeleton lines are as tall as the cap height of the text they stand in for: text size 2 has a
// line height of 23 and an ascender and descender of 6, text size 1 one of 19, 5 and 5
const TEXT_SIZE_2_CAP_HEIGHT = 11
const TEXT_SIZE_1_CAP_HEIGHT = 9

interface BlockFallbackProps {
  hasBlockActions: boolean
  isFullscreen: boolean
  /** A path deeper than the root array means the block is nested in a container. */
  nested: boolean
}

/** The horizontal gutter `TextBlock` and `BlockObject` give a top-level block. */
function gutter({hasBlockActions, isFullscreen, nested}: BlockFallbackProps): BlockPadding {
  if (nested) return {paddingX: 0}
  if (isFullscreen) return hasBlockActions ? {paddingLeft: 5, paddingRight: 2} : {paddingX: 5}
  return hasBlockActions ? {paddingLeft: 3, paddingRight: 2} : {paddingX: 3}
}

/**
 * Stands in for a text block while its lazy block component loads: one line at the block's
 * vertical spacing, so the blocks around it stay roughly where they are.
 */
export function TextBlockFallback(
  props: BlockFallbackProps & {listItem?: string; style?: string},
): React.JSX.Element {
  const {listItem, style, ...gutterProps} = props
  const outerPadding: BlockPadding = listItem
    ? {paddingY: 2}
    : TEXT_STYLE_PADDING[style || 'normal'] || {paddingY: 2}

  return (
    <div
      contentEditable={false}
      data-testid="text-block-fallback"
      style={paddingStyle(outerPadding)}
    >
      <div style={paddingStyle(gutter(gutterProps))}>
        <Skeleton height={TEXT_SIZE_2_CAP_HEIGHT} radius={1} width="60%" />
      </div>
    </div>
  )
}

/**
 * Stands in for a block object while its lazy block component loads: the bordered card with a
 * preview row, at the spacing `BlockObject` uses.
 */
export function BlockObjectFallback(props: BlockFallbackProps): React.JSX.Element {
  return (
    <div contentEditable={false} data-testid="block-object-fallback">
      <div {...stylex.props(styles.row)}>
        <div {...stylex.props(styles.grow)} style={paddingStyle(gutter(props))}>
          <StudioCard border padding={1} radius={1}>
            <HStack align="center" gap={2} padding={2}>
              <Skeleton
                height={PREVIEW_SIZES.block.media.height}
                radius={1}
                width={PREVIEW_SIZES.block.media.width}
              />
              <Skeleton height={TEXT_SIZE_1_CAP_HEIGHT} radius={1} width={160} />
            </HStack>
          </StudioCard>
        </div>
      </div>
    </div>
  )
}
