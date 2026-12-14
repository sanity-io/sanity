import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {TEXT_BULLET_MARKERS, TEXT_LEVELS, TEXT_NUMBER_FORMATS} from './constants'
import {createListName} from './helpers'

export const styles = stylex.create({
  root: {
    '--marker-bg-color': 'transparent',
    'position': 'relative',
  },
  rootMultiply: {
    mixBlendMode: 'multiply',
  },
  rootScreen: {
    mixBlendMode: 'screen',
  },
  rootMarkers: {
    '--marker-bg-color': `light-dark(${primitives['--sanity-palette-purple-50']}, ${primitives['--sanity-palette-purple-950']})`,
  },
  rootWarning: {
    '--card-border-color': semantic['--sanity-color-ghost-caution-enabled-border'],
    '--marker-bg-color': semantic['--sanity-color-ghost-caution-hovered-bg'],
  },
  rootError: {
    '--card-border-color': semantic['--sanity-color-ghost-critical-enabled-border'],
    '--marker-bg-color': semantic['--sanity-color-ghost-critical-hovered-bg'],
  },
  outer: {
    minHeight: 0,
    minWidth: 0,
  },
  wrapper: {
    minHeight: 0,
    minWidth: 0,
    position: 'relative',
  },
  innerRow: {
    minHeight: 0,
    minWidth: 0,
    display: 'flex',
    flexBasis: '0%',
    flexGrow: 1,
  },
  grow: {
    minHeight: 0,
    minWidth: 0,
    flexBasis: '0%',
    flexGrow: 1,
  },
  listPrefixWrapper: {
    userSelect: 'none',
    whiteSpace: 'nowrap',
  },
  listPrefix: {
    position: 'absolute',
    marginLeft: '-4.5rem',
    width: '3.75rem',
    textAlign: 'right',
    boxSizing: 'border-box',
  },
  listPrefixNumber: {
    fontVariantNumeric: 'tabular-nums',
  },
  listPrefixBullet: {
    position: 'relative',
    top: '-0.1875em',
  },
  blockActionsOuter: {
    minHeight: 0,
    minWidth: 0,
    lineHeight: 0,
    width: '25px',
    position: 'relative',
    marginRight: primitives['--sanity-space-3'],
  },
  // The button box is 25px (the cap height of text size 1 plus a space of 2 on each side), and the
  // actions are centred on the cap height of text size 2, which is 11px
  blockActionsInner: {
    display: 'flex',
    userSelect: 'none',
    position: 'absolute',
    right: 0,
    top: '-7px',
  },
  tooltipBox: {
    minHeight: 0,
    minWidth: 0,
    maxWidth: '250px',
  },
  textFlex: {
    minHeight: 0,
    minWidth: 0,
    display: 'flex',
    alignItems: 'flex-start',
    position: 'relative',
  },
  textLevel: (level: number) => ({
    paddingLeft: `${level * 32}px`,
  }),
  text: {
    overflowWrap: 'anywhere',
    textTransform: 'none',
    whiteSpace: 'pre-wrap',
    fontFamily: primitives['--sanity-font-family-sans'],
    flex: 1,
  },
  changeIndicatorWrapper: {
    position: 'absolute',
    width: primitives['--sanity-space-2'],
    right: 0,
    top: 0,
    bottom: 0,
    paddingLeft: primitives['--sanity-space-1'],
    paddingRight: primitives['--sanity-space-2'],
    userSelect: 'none',
  },
  changeIndicatorDebug: {
    borderColor: 'red',
    borderStyle: 'solid',
    borderWidth: 1,
  },
  changeIndicatorHidden: {
    display: 'none',
  },
})

// The marker background, the list prefix counters and the selection colour sit on elements the
// block does not render itself (the text style's wrapper, the spans the editor renders), so they are
// plain rules in a stylesheet that React hoists into the head once.
const LEVEL_RULES = TEXT_LEVELS.map((level) => {
  const numberMarker = TEXT_NUMBER_FORMATS[(level - 1) % TEXT_NUMBER_FORMATS.length]
  const bulletMarker = TEXT_BULLET_MARKERS[(level - 1) % TEXT_BULLET_MARKERS.length]

  return `
[data-pte-text-root][data-list-item='number'][data-list-level='${level}'] [data-list-prefix] > span::before {
  content: counter(${createListName(level)}, ${numberMarker}) '.';
}
[data-pte-text-root][data-list-item='bullet'][data-list-level='${level}'] [data-list-prefix] > span::before {
  content: '${bulletMarker}';
  font-size: 0.46666em;
}`
}).join('\n')

export const TEXT_BLOCK_CSS = `
[data-pte-text-root] > div::before {
  content: '';
  position: absolute;
  top: calc(-1 * var(--sanity-space-1));
  bottom: calc(-1 * var(--sanity-space-1));
  left: calc(-1 * var(--sanity-space-1));
  right: calc(-1 * var(--sanity-space-1));
  border-radius: var(--sanity-radius-2);
  background-color: var(--marker-bg-color);
  z-index: -1;
  pointer-events: none;
}
[data-pte-text-root] [data-text] *::selection {
  background-color: color-mix(in srgb, var(--sanity-color-focus-ring) 30%, transparent);
}
${LEVEL_RULES}
`
