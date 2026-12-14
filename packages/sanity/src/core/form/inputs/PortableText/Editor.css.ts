import {css} from '#styled-system/css'

export const placeholder = css({
  color: '{colors.input.default.enabled.placeholder}',
})

/*
 * The Editor's fullscreen and one line states come from data attributes of the elements, which
 * select the custom properties the rules below read.
 */
export const root = css({
  'flexDirection': 'column',

  '&[data-fullscreen="true"]': {
    height: '100%',
  },

  '&[data-fullscreen="false"]': {
    minHeight: '5em',
    overflow: 'auto',
  },
})

export const rootOneLine = css({
  '&[data-fullscreen="false"]': {
    resize: 'none',
    height: 'auto',
  },
})

export const rootMultiLine = css({
  '&[data-fullscreen="false"]': {
    resize: 'vertical',
    height: '19em',
  },
})

export const toolbarCard = css({
  zIndex: 10,
  lineHeight: 0,
})

export const editableCard = css({
  'position': 'relative',
  'overflow': 'clip',

  '& > [data-portal]': {
    'position': 'absolute',
    'top': 0,
    'left': 0,
    'right': 0,
    'bottom': 0,
    'pointerEvents': 'none',

    '& > *': {
      pointerEvents: 'initial',
    },
  },

  '&::selection, & *::selection': {
    backgroundColor: 'transparent',
  },
})

export const scroller = css({
  'position': 'relative',
  'overflow': 'auto',
  'height': '100%',
  'display': 'flex',
  'flexDirection': 'column',

  '& > *': {
    flex: 1,
    minHeight: 'auto',
  },
})

/**
 * In fullscreen the editable is wrapped in a presence overlay, whose content row this fills so
 * the editable below keeps its `height: 100%` chain intact and stays clickable all the way down.
 * Otherwise it is the scroller's flex child, which must not get a definite height: a flex item's
 * automatic minimum size is then capped to it and the content gets clipped.
 */
export const editableContentFullscreen = css({
  height: '100%',
})

export const editableWrapper = css({
  '--pt-gutter': '{spacing.3}',
  '--pt-padding-bottom': '{spacing.5}',

  'height': '100%',
  'width': '100%',
  'counterReset':
    'list-level-1 list-level-2 list-level-3 list-level-4 list-level-5 list-level-6 list-level-7 list-level-8 list-level-9 list-level-10',
  'overflow': 'clip',

  '&[data-fullscreen="true"]': {
    '--pt-gutter': '{spacing.5}',
  },

  '&[data-fullscreen="true"]:not([data-one-line])': {
    '--pt-padding-bottom': '{spacing.9}',
  },

  '&[data-one-line]': {
    '--pt-padding-bottom': '0',
  },

  '& > div': {
    height: '100%',
  },

  /* The table plugin sets `font-weight` on the `<td>`, but the `Text` of the cell sets its own weight and breaks the inheritance, so header text needs this rule. */
  '& .pt-plugin-table td[data-pt-plugin-table-header] [data-ui="Text"]': {
    fontWeight: 'var(--pt-plugin-table-header-weight, 600)',
  },

  '& [data-pt-editor]': {
    'display': 'block',
    'width': '100%',
    'height': '100%',
    'paddingBottom': 'var(--pt-padding-bottom)',

    /* Reset the list count each time a list index of 1 is encountered for the current level. */
    '& [data-level="1"][data-list-index="1"]': {
      counterSet: 'list-level-1 1',
    },
    /* Otherwise, increment the list count for the current level. */
    '& [data-level="1"]:not([data-list-index="1"])': {
      counterIncrement: 'list-level-1',
    },

    /* Reset the list count each time a list index of 1 is encountered for the current level. */
    '& [data-level="2"][data-list-index="1"]': {
      counterSet: 'list-level-2 1',
    },
    /* Otherwise, increment the list count for the current level. */
    '& [data-level="2"]:not([data-list-index="1"])': {
      counterIncrement: 'list-level-2',
    },

    /* Reset the list count each time a list index of 1 is encountered for the current level. */
    '& [data-level="3"][data-list-index="1"]': {
      counterSet: 'list-level-3 1',
    },
    /* Otherwise, increment the list count for the current level. */
    '& [data-level="3"]:not([data-list-index="1"])': {
      counterIncrement: 'list-level-3',
    },

    /* Reset the list count each time a list index of 1 is encountered for the current level. */
    '& [data-level="4"][data-list-index="1"]': {
      counterSet: 'list-level-4 1',
    },
    /* Otherwise, increment the list count for the current level. */
    '& [data-level="4"]:not([data-list-index="1"])': {
      counterIncrement: 'list-level-4',
    },

    /* Reset the list count each time a list index of 1 is encountered for the current level. */
    '& [data-level="5"][data-list-index="1"]': {
      counterSet: 'list-level-5 1',
    },
    /* Otherwise, increment the list count for the current level. */
    '& [data-level="5"]:not([data-list-index="1"])': {
      counterIncrement: 'list-level-5',
    },

    /* Reset the list count each time a list index of 1 is encountered for the current level. */
    '& [data-level="6"][data-list-index="1"]': {
      counterSet: 'list-level-6 1',
    },
    /* Otherwise, increment the list count for the current level. */
    '& [data-level="6"]:not([data-list-index="1"])': {
      counterIncrement: 'list-level-6',
    },

    /* Reset the list count each time a list index of 1 is encountered for the current level. */
    '& [data-level="7"][data-list-index="1"]': {
      counterSet: 'list-level-7 1',
    },
    /* Otherwise, increment the list count for the current level. */
    '& [data-level="7"]:not([data-list-index="1"])': {
      counterIncrement: 'list-level-7',
    },

    /* Reset the list count each time a list index of 1 is encountered for the current level. */
    '& [data-level="8"][data-list-index="1"]': {
      counterSet: 'list-level-8 1',
    },
    /* Otherwise, increment the list count for the current level. */
    '& [data-level="8"]:not([data-list-index="1"])': {
      counterIncrement: 'list-level-8',
    },

    /* Reset the list count each time a list index of 1 is encountered for the current level. */
    '& [data-level="9"][data-list-index="1"]': {
      counterSet: 'list-level-9 1',
    },
    /* Otherwise, increment the list count for the current level. */
    '& [data-level="9"]:not([data-list-index="1"])': {
      counterIncrement: 'list-level-9',
    },

    /* Reset the list count each time a list index of 1 is encountered for the current level. */
    '& [data-level="10"][data-list-index="1"]': {
      counterSet: 'list-level-10 1',
    },
    /* Otherwise, increment the list count for the current level. */
    '& [data-level="10"]:not([data-list-index="1"])': {
      counterIncrement: 'list-level-10',
    },

    '& > .pt-list-item-bullet + .pt-list-item-number, & > .pt-list-item-number + .pt-list-item-bullet':
      {
        marginTop: '{spacing.3}',
      },

    '& > :not(.pt-list-item) + .pt-list-item': {
      marginTop: '{spacing.2}',
    },

    '& > .pt-list-item + :not(.pt-list-item)': {
      marginTop: '{spacing.3}',
    },

    '& > :first-child': {
      paddingTop: 'var(--pt-gutter)',
    },

    '& > [data-pt-block]': {
      /* Positioning context for the absolutely-positioned drop indicator so it
         sizes to the block (the centred text column) instead of the full-width
         [data-pt-editor], which overshoots the block in fullscreen. */
      position: 'relative',
      margin: '0 auto',
      maxWidth: '{sizes.container.1}',
    },

    /* Container nodes are consumer-rendered and miss the inner-padding gutter
     * the text-block/object components apply. Padding a container is unreliable
     * (a table ignores it for cell layout), so narrow the box via max-width
     * minus the gutter on both sides instead, centred by the margin auto above. */
    '& > [data-pt-block="container"]': {
      width: 'calc(100% - 2 * var(--pt-gutter))',
      maxWidth: 'calc({sizes.container.1} - 2 * var(--pt-gutter))',
    },

    '& .pt-drop-indicator': {
      pointerEvents: 'none',
      border: '1px solid var(--card-focus-ring-color) !important',
      height: '0px !important',
      borderRadius: '{radii.2}',
      marginTop: '-3px',
      left: 'calc(var(--pt-gutter) - 1px)',
      right: 'calc(var(--pt-gutter) - 1px)',
      width: 'calc(100% - 2 * var(--pt-gutter) + 2px) !important',
    },

    /* A block nested in a container is its own positioning context, so its drop
       indicator sizes to the block (the cell) instead of escaping to the
       container, and spans the full width: the container owns the gutter. */
    '& [data-pt-block] [data-pt-block]': {
      position: 'relative',
    },

    '& [data-pt-block] [data-pt-block] .pt-drop-indicator': {
      left: 0,
      right: 0,
      width: '100% !important',
    },
  },
})
