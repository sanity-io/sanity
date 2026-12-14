import {css} from '#styled-system/css'

export const chartContainer = css({
  position: 'relative',
})

export const chart = css({
  'display': 'block',
  'height': 'auto',
  'touchAction': 'none',
  'userSelect': 'none',
  'width': '100%',
  'cursor': 'crosshair',
  '&[data-dragging]': {
    cursor: 'grabbing',
  },
})

/** Placed by `--tooltip-x`, `--tooltip-y` (percent of the chart) and the two translations. */
export const pointTooltipPositioner = css({
  left: 'var(--tooltip-x)',
  pointerEvents: 'none',
  position: 'absolute',
  top: 'var(--tooltip-y)',
  transform: 'translate(var(--tooltip-translate-x), var(--tooltip-translate-y))',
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

export const tooltipDetailValue = css({
  '&&': {
    fontVariantNumeric: 'tabular-nums',
    textAlign: 'right',
  },
})
