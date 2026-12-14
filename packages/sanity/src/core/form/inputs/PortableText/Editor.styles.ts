import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {TEXT_LEVELS} from './text/constants'
import {createListName} from './text/helpers'

export const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
  },
  rootFullscreen: {
    height: '100%',
  },
  rootCollapsed: {
    minHeight: '5em',
    overflow: 'auto',
  },
  rootResizable: {
    height: '19em',
    resize: 'vertical',
  },
  rootOneLine: {
    height: 'auto',
    resize: 'none',
  },
  toolbarCard: {
    lineHeight: 0,
    zIndex: 10,
  },
  // A flex item whose overflow is `clip` still has its content as its minimum height, which would
  // grow it past the editor instead of letting the scroller inside it scroll
  editableCard: {
    flex: 1,
    minHeight: 0,
    overflow: 'clip',
    position: 'relative',
  },
  portal: {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
  },
  scroller: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    overflow: 'auto',
    position: 'relative',
  },
  // In fullscreen the editable is wrapped in a presence overlay, whose content row this fills so
  // the editable below keeps its `height: 100%` chain intact and stays clickable all the way down.
  // Otherwise it is the scroller's flex child, which must not get a definite height: a flex item's
  // automatic minimum size is then capped to it and the content gets clipped.
  content: {
    height: 'auto',
  },
  contentFullscreen: {
    height: '100%',
  },
  wrapper: {
    height: '100%',
    overflow: 'clip',
    width: '100%',
  },
  gutter: {
    '--pte-gutter': primitives['--sanity-space-3'],
    '--pte-gutter-rem': '0.75rem',
    '--pte-bottom': primitives['--sanity-space-5'],
  },
  gutterFullscreen: {
    '--pte-gutter': primitives['--sanity-space-5'],
    '--pte-gutter-rem': '2rem',
    '--pte-bottom': primitives['--sanity-space-9'],
  },
  gutterOneLine: {
    '--pte-bottom': '0px',
  },
  placeholder: {
    color: semantic['--sanity-color-input-default-enabled-placeholder'],
  },
})

const LIST_COUNTERS = TEXT_LEVELS.map((level) => createListName(level)).join(' ')

const LIST_COUNTER_RULES = TEXT_LEVELS.map((level) => {
  const name = createListName(level)
  return `
/* Reset the list count each time a list index of 1 is encountered for the current level. */
[data-pte-editable-wrapper] [data-pt-editor] [data-level='${level}'][data-list-index='1'] {
  counter-set: ${name} 1;
}
/* Otherwise, increment the list count for the current level. */
[data-pte-editable-wrapper] [data-pt-editor] [data-level='${level}']:not([data-list-index='1']) {
  counter-increment: ${name};
}`
}).join('\n')

// The editor's own elements (the editable, its blocks, the lists and the drop indicator) belong to
// the editor, so the rules that shape them are plain rules in a stylesheet that React hoists into
// the head once. They read the gutter from custom properties on the wrapper.
export const EDITOR_CSS = `
[data-pte-editable-wrapper] {
  counter-reset: ${LIST_COUNTERS};
}
[data-pte-editable-wrapper] > div {
  height: 100%;
}
[data-pte-editable-wrapper] [data-pt-editor] {
  display: block;
  width: 100%;
  height: 100%;
  padding-bottom: var(--pte-bottom);
}
${LIST_COUNTER_RULES}
[data-pte-editable-wrapper] [data-pt-editor] > .pt-list-item-bullet + .pt-list-item-number,
[data-pte-editable-wrapper] [data-pt-editor] > .pt-list-item-number + .pt-list-item-bullet {
  margin-top: var(--sanity-space-3);
}
[data-pte-editable-wrapper] [data-pt-editor] > :not(.pt-list-item) + .pt-list-item {
  margin-top: var(--sanity-space-2);
}
[data-pte-editable-wrapper] [data-pt-editor] > .pt-list-item + :not(.pt-list-item) {
  margin-top: var(--sanity-space-3);
}
[data-pte-editable-wrapper] [data-pt-editor] > :first-child {
  padding-top: var(--pte-gutter);
}
[data-pte-editable-wrapper] [data-pt-editor] > [data-pt-block] {
  /* Positioning context for the absolutely-positioned drop indicator so it sizes to the block (the
     centred text column) instead of the full-width [data-pt-editor], which overshoots the block in
     fullscreen. */
  position: relative;
  margin: 0 auto;
  max-width: var(--sanity-container-1);
}
/* Container nodes are consumer-rendered and miss the inner-padding gutter the text-block/object
   components apply. Padding a container is unreliable (a table ignores it for cell layout), so
   narrow the box via max-width minus the gutter on both sides instead, centred by the margin auto
   above. */
[data-pte-editable-wrapper] [data-pt-editor] > [data-pt-block='container'] {
  width: calc(100% - 2 * var(--pte-gutter));
  max-width: calc(var(--sanity-container-1) - 2 * var(--pte-gutter));
}
[data-pte-editable-wrapper] [data-pt-editor] .pt-drop-indicator {
  pointer-events: none;
  border: 1px solid var(--card-focus-ring-color) !important;
  height: 0px !important;
  border-radius: var(--sanity-radius-2);
  margin-top: -3px;
  left: calc(var(--pte-gutter-rem) - 1px);
  right: calc(var(--pte-gutter-rem) - 1px);
  width: calc(100% - 2 * var(--pte-gutter-rem) + 2px) !important;
}
/* A block nested in a container is its own positioning context, so its drop indicator sizes to the
   block (the cell) instead of escaping to the container, and spans the full width: the container
   owns the gutter. */
[data-pte-editable-wrapper] [data-pt-editor] [data-pt-block] [data-pt-block] {
  position: relative;
}
[data-pte-editable-wrapper] [data-pt-editor] [data-pt-block] [data-pt-block] .pt-drop-indicator {
  left: 0;
  right: 0;
  width: 100% !important;
}
[data-pte-scroller] > * {
  flex: 1;
  min-height: auto;
}
[data-pte-editable-card] > [data-portal] > * {
  pointer-events: initial;
}
[data-pte-editable-card]::selection,
[data-pte-editable-card] *::selection {
  background-color: transparent;
}
`
