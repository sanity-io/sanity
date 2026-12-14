import {css} from '#styled-system/css'

export const emojiText = css({
  fontFamily:
    "'Twemoji Mozilla', 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji', 'EmojiOne Color', 'Android Emoji', sans-serif",
})

/**
 * A surface without a background. It forces nested components to adhere to the default tone and
 * bypasses the background of that tone.
 */
export const transparentCard = css({
  '&&&': {
    background: 'none',
  },
})

/** A pill with an emoji and a count. */
export const reactionButton = css({
  '&&&&&': {
    paddingInline: 'var(--sui-space-2)',
    paddingBlock: 'var(--sui-space-2)',
  },
})

export const tooltipContent = css({
  maxWidth: '180px',
})

export const tooltipGroup = css({
  display: 'inline-block',
})

export const inlineText = css({
  '&&&': {
    display: 'inline-block',
    whiteSpace: 'break-spaces',
  },
})

export const tooltipTextBox = css({
  lineHeight: 1,
  textAlign: 'center',
})
