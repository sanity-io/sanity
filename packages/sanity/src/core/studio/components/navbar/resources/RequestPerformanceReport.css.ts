import {css} from '#styled-system/css'

/** Set inline by `PointTooltip` from the position of the hovered point in the chart */
export const pointLeftVar = '--request-performance-point-left'
export const pointTopVar = '--request-performance-point-top'
export const pointTransformVar = '--request-performance-point-transform'

export const chartContainer = css({
  position: 'relative',
})

export const pointTooltipPositioner = css({
  left: `var(${pointLeftVar})`,
  pointerEvents: 'none',
  position: 'absolute',
  top: `var(${pointTopVar})`,
  transform: `var(${pointTransformVar})`,
  width: '220px',
  zIndex: 1,
})

export const summaryTable = css({
  'borderCollapse': 'collapse',
  'tableLayout': 'fixed',
  'width': '100%',

  '& th, & td': {
    padding: '4px 8px',
  },

  '& th:first-child, & td:first-child': {
    paddingLeft: 0,
    textAlign: 'left',
    width: '36%',
  },

  '& th:not(:first-child), & td:not(:first-child)': {
    fontVariantNumeric: 'tabular-nums',
    textAlign: 'right',
  },

  '& th:last-child, & td:last-child': {
    paddingRight: 0,
  },

  '& tbody tr': {
    transition: 'opacity 120ms ease-out',
  },

  '& tbody tr[data-muted="true"]': {
    opacity: 0.4,
  },
})

export const seriesButton = css({
  'alignItems': 'center',
  'background': 'none',
  'border': 0,
  'color': 'inherit',
  'cursor': 'pointer',
  'display': 'flex',
  'font': 'inherit',
  'gap': '8px',
  'margin': '-4px',
  'padding': '4px',

  '&:focus-visible': {
    borderRadius: '3px',
    outline: '2px solid var(--card-focus-ring-color)',
    outlineOffset: '1px',
  },
})

export const seriesMarker = css({
  flex: 'none',
  height: '12px',
  width: '12px',
})
