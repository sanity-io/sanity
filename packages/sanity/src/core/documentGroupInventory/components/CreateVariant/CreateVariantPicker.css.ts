import {css} from '#styled-system/css'

/** A title over its select, sharing one left edge. */
export const createVariantPickerField = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '{spacing.2}',
})

/** The title and its info button, on the title's text line. */
export const createVariantPickerTitleRow = css({
  display: 'flex',
  alignItems: 'center',
  gap: '{spacing.1}',
})

/**
 * The info button's box: zero high with visible overflow, so the button is centred on the title
 * line without making the line taller.
 */
export const createVariantPickerInfo = css({
  display: 'inline-flex',
  alignItems: 'center',
  height: 0,
  overflow: 'visible',
})

/**
 * The info glyph takes the muted foreground, the chevron's colour (about 4.5:1 light, 5.3:1 dark),
 * rather than the bleed button's icon colour.
 */
export const createVariantPickerInfoButton = css({
  '&&&:not(:hover)': {
    '--card-icon-color': 'var(--card-muted-fg-color)',
  },
})

/** The quieter line under a select. */
export const createVariantPickerDescription = css({
  minWidth: 0,
})

/**
 * The select, the size of the "Create variant definition" dialog's condition inputs. The height is
 * in rem, so it grows with the reader's font size.
 */
export const createVariantPickerSelect = css({
  '&&': {
    width: '100%',
    minWidth: 0,
    height: '2.0625rem',
    paddingBlock: 0,
  },
  '&& > span': {
    paddingBlock: 0,
  },
  /*
   * The select's 1px edge is the button's `--card-border-color`, about 1.25:1 against the card in
   * both schemes, and its fill is barely darker than the card, so nothing marked the field (WCAG
   * 1.4.11 asks 3:1 for a component's boundary). The edge takes the muted foreground instead, the
   * chevron's colour (about 4.5:1 light, 5.3:1 dark). Four classes beat the button's own hover and
   * pressed rules, which set the border colour again; the focus ring replaces the edge as before,
   * and a disabled select keeps its disabled border.
   */
  '&&&&:not(:disabled)': {
    '--card-border-color': 'var(--card-muted-fg-color)',
  },
})

/**
 * A glyph in the select keeps its natural size and is centred on the text line. The zero-high box
 * with visible overflow keeps it from changing the select's height.
 */
const glyphBox = css.raw({
  display: 'inline-flex',
  flexShrink: 0,
  alignItems: 'center',
  height: 0,
  overflow: 'visible',
  fontSize: '0.9375rem',
  lineHeight: 0,
})

export const createVariantPickerGlyph = css(glyphBox)

/**
 * The glyph of an empty select, and the chevron, are muted, whatever colour the glyph owns. A
 * variant mark paints itself in the variant colour, so its colour variables are overridden too.
 */
export const createVariantPickerMutedGlyph = css(glyphBox, {
  '&&, && [data-ui="VariantMark"]': {
    'color': 'var(--card-muted-fg-color)',
    '--icon-color': 'var(--card-muted-fg-color)',
    '--card-icon-color': 'var(--card-muted-fg-color)',
  },
})

/** Set inline by the picker: the least width of its menu */
export const minMenuWidthVar = '--create-variant-picker-min-menu-width'

/**
 * The menu: as wide as its select, never narrower than `MIN_MENU_WIDTH` (set inline). The search
 * field stays pinned above the list, which scrolls as in every other studio menu. Long names end
 * in an ellipsis instead of widening the menu.
 */
export const createVariantPickerMenu = css({
  '&&&': {
    minWidth: `min(var(${minMenuWidthVar}), calc(100vw - 2 * {spacing.3}))`,
    maxWidth: 'calc(100vw - 2 * {spacing.3})',
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    minHeight: 0,
    overflow: 'hidden',
  },
  '&&& [data-ui="MenuItem"]': {
    minWidth: 0,
    maxWidth: '100%',
  },
  '&&& > [data-ui="Stack"]': {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    minHeight: 0,
    gap: 0,
    overflow: 'hidden',
  },
})
