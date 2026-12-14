import {describe, expect, it} from 'vitest'

import {
  EDITOR_FONT_SIZE,
  EDITOR_LINE_HEIGHT,
  editorContentPaddingTop,
  editorLineHeight,
  firstEditorLineStyle,
} from './editorMetrics'

describe('editor metrics', () => {
  it('derives the line height from the text size', () => {
    expect(editorLineHeight).toBe(`${EDITOR_FONT_SIZE * EDITOR_LINE_HEIGHT}px`)
  })

  it('starts the first line flush under a header, and below a floating label otherwise', () => {
    expect(editorContentPaddingTop(true)).toBe('0px')
    expect(editorContentPaddingTop(false)).toBe('var(--sanity-space-5)')
  })

  it('sets text beside an editor in the box of its first line under a header', () => {
    expect(firstEditorLineStyle).toEqual({
      paddingTop: editorContentPaddingTop(true),
      lineHeight: editorLineHeight,
    })
  })
})
