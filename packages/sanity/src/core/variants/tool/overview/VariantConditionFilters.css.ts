import {css} from '#styled-system/css'

/** The add-filter popover's content: the dimensions on the left, their values on the right. */
export const addFilterContent = css({
  width: '520px',
})

export const addFilterSearch = css({
  borderBottom: '1px solid var(--card-border-color)',
})

export const addFilterDimensions = css({
  width: '240px',
  borderRight: '1px solid var(--card-border-color)',
})

/** The filter bar, as wide as its content while no filter is active. */
export const filtersBarInline = css({
  display: 'inline-flex',
})

/** An active filter chip: its icon takes the tone's icon colour, its text the muted foreground. */
export const chipIcon = css({
  '&&': {
    '--sui-icon-color': 'var(--card-icon-color)',
    'margin': '-0.375rem',
    'display': 'block',
  },
})

export const chipText = css({
  '&&': {
    whiteSpace: 'nowrap',
    color: 'var(--card-muted-fg-color)',
  },
})

/** The always-expanded copy of the chips, measured to decide whether the visible ones collapse. */
export const chipsMeasure = css({
  left: 0,
  pointerEvents: 'none',
  position: 'absolute',
  top: 0,
  visibility: 'hidden',
})

/** The thin rule between the add control and the active chips. */
export const filterRule = css({
  flex: 'none',
  width: '1px',
  height: '20px',
  background: 'var(--card-border-color)',
})
