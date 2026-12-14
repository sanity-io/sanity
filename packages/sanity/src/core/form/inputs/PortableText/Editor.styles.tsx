import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {Card, type CardProps} from '../../../../kit'
import {sx} from '../../../../kit/sx'
import {ScrollContainer} from '../../../components/scroll/scrollContainer'

// StyleX cannot reach into the editor's DOM, which the Portable Text editor renders, so the rules
// for it are conditions on the wrapper's own properties: `:is(*)` is the wrapper, the rest of the
// key is the descendant.
const EDITOR = ':is(*) [data-pt-editor]'
// `:where()` keeps the exclusion from adding specificity, so the list rhythm below still wins
const BLOCK = `${EDITOR} > [data-pt-block]:where(:not([data-pt-block='container']))`
const CONTAINER = `${EDITOR} > [data-pt-block='container']`
const NESTED_BLOCK = `${EDITOR} [data-pt-block] [data-pt-block]`
const DROP_INDICATOR = `${EDITOR} .pt-drop-indicator`
const NESTED_DROP_INDICATOR = `${NESTED_BLOCK} .pt-drop-indicator`
const BULLET_BEFORE_NUMBER = `${EDITOR} > .pt-list-item-bullet + .pt-list-item-number`
const NUMBER_BEFORE_BULLET = `${EDITOR} > .pt-list-item-number + .pt-list-item-bullet`
const LIST_AFTER_TEXT = `${EDITOR} > :not(.pt-list-item) + .pt-list-item`
const TEXT_AFTER_LIST = `${EDITOR} > .pt-list-item + :not(.pt-list-item)`
const FIRST_CHILD = `${EDITOR} > :first-child`
// The table plugin sets a header cell's weight on its `<td>`, but a text component sets its own,
// which breaks the inheritance: any text inside a header cell, custom renderers included, takes
// the plugin's token (`TablePlugin` provides it).
const TABLE_HEADER_TEXT = `${EDITOR} td[data-pt-plugin-table-header] [data-ui='Text']`

const space2 = primitives['--sanity-space-2']
const space3 = primitives['--sanity-space-3']
const space5 = primitives['--sanity-space-5']
const space9 = primitives['--sanity-space-9']
const container1 = primitives['--sanity-container-1']

const rootStyles = stylex.create({
  root: {
    display: {'default': 'flex', ':where([hidden])': 'none'},
    flexDirection: 'column',
  },
  fullscreen: {
    height: '100%',
  },
  inline: {
    minHeight: '5em',
    overflow: 'auto',
    resize: 'vertical',
    height: '19em',
  },
  inlineOneLine: {
    minHeight: '5em',
    overflow: 'auto',
    resize: 'none',
    height: 'auto',
  },
})

const toolbarCardStyles = stylex.create({
  root: {
    zIndex: 10,
    lineHeight: 0,
  },
})

const editableCardStyles = stylex.create({
  root: {
    // The card is a flex item that must give way to the editor's own scroller
    'minHeight': 0,
    'position': 'relative',
    'overflow': 'clip',
    'backgroundColor': {
      'default': 'var(--card-bg-color)',
      ':is(*) *::selection': 'transparent',
    },
    '::selection': {
      backgroundColor: 'transparent',
    },
  },
})

const portalStyles = stylex.create({
  root: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: {'default': 'none', ':is(*) > *': 'initial'},
  },
})

const scrollerStyles = stylex.create({
  root: {
    position: 'relative',
    overflow: 'auto',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    flex: {'default': null, ':is(*) > *': 1},
    minHeight: {'default': null, ':is(*) > *': 'auto'},
  },
})

const contentStyles = stylex.create({
  fullscreen: {height: '100%'},
  inline: {height: 'auto'},
})

/** What every editable has, whatever its gutter: counters, list rhythm and block positioning. */
const wrapperStyles = stylex.create({
  root: {
    height: {'default': '100%', ':is(*) > div': '100%', [EDITOR]: '100%'},
    overflow: 'clip',
    counterReset:
      'list-level-1 list-level-2 list-level-3 list-level-4 list-level-5 list-level-6 list-level-7 list-level-8 list-level-9 list-level-10',
    counterSet: {
      default: null,
      [`${EDITOR} [data-level='1'][data-list-index='1']`]: 'list-level-1 1',
      [`${EDITOR} [data-level='2'][data-list-index='1']`]: 'list-level-2 1',
      [`${EDITOR} [data-level='3'][data-list-index='1']`]: 'list-level-3 1',
      [`${EDITOR} [data-level='4'][data-list-index='1']`]: 'list-level-4 1',
      [`${EDITOR} [data-level='5'][data-list-index='1']`]: 'list-level-5 1',
      [`${EDITOR} [data-level='6'][data-list-index='1']`]: 'list-level-6 1',
      [`${EDITOR} [data-level='7'][data-list-index='1']`]: 'list-level-7 1',
      [`${EDITOR} [data-level='8'][data-list-index='1']`]: 'list-level-8 1',
      [`${EDITOR} [data-level='9'][data-list-index='1']`]: 'list-level-9 1',
      [`${EDITOR} [data-level='10'][data-list-index='1']`]: 'list-level-10 1',
    },
    counterIncrement: {
      default: null,
      [`${EDITOR} [data-level='1']:not([data-list-index='1'])`]: 'list-level-1',
      [`${EDITOR} [data-level='2']:not([data-list-index='1'])`]: 'list-level-2',
      [`${EDITOR} [data-level='3']:not([data-list-index='1'])`]: 'list-level-3',
      [`${EDITOR} [data-level='4']:not([data-list-index='1'])`]: 'list-level-4',
      [`${EDITOR} [data-level='5']:not([data-list-index='1'])`]: 'list-level-5',
      [`${EDITOR} [data-level='6']:not([data-list-index='1'])`]: 'list-level-6',
      [`${EDITOR} [data-level='7']:not([data-list-index='1'])`]: 'list-level-7',
      [`${EDITOR} [data-level='8']:not([data-list-index='1'])`]: 'list-level-8',
      [`${EDITOR} [data-level='9']:not([data-list-index='1'])`]: 'list-level-9',
      [`${EDITOR} [data-level='10']:not([data-list-index='1'])`]: 'list-level-10',
    },
    display: {default: null, [EDITOR]: 'block'},
    fontWeight: {default: null, [TABLE_HEADER_TEXT]: 'var(--pt-plugin-table-header-weight, 600)'},
    position: {default: null, [BLOCK]: 'relative', [NESTED_BLOCK]: 'relative'},
    marginInline: {default: null, [BLOCK]: 'auto'},
    marginTop: {
      default: null,
      [BLOCK]: 0,
      [BULLET_BEFORE_NUMBER]: space3,
      [NUMBER_BEFORE_BULLET]: space3,
      [LIST_AFTER_TEXT]: space2,
      [TEXT_AFTER_LIST]: space3,
      [DROP_INDICATOR]: -3,
    },
    marginBottom: {default: null, [BLOCK]: 0},
    pointerEvents: {default: null, [DROP_INDICATOR]: 'none'},
    borderWidth: {default: null, [DROP_INDICATOR]: '1px !important'},
    borderStyle: {default: null, [DROP_INDICATOR]: 'solid !important'},
    borderColor: {default: null, [DROP_INDICATOR]: 'var(--card-focus-ring-color) !important'},
    borderRadius: {default: null, [DROP_INDICATOR]: primitives['--sanity-radius-2']},
  },
})

/** What differs between the inline and the fullscreen editable: the gutter beside the blocks. */
const gutterStyles = stylex.create({
  inline: {
    width: {
      default: '100%',
      [EDITOR]: '100%',
      [CONTAINER]: `calc(100% - ${space3} * 2)`,
      [DROP_INDICATOR]: `calc(100% - ${space3} * 2 + 2px) !important`,
      [NESTED_DROP_INDICATOR]: '100% !important',
    },
    maxWidth: {
      default: null,
      [BLOCK]: container1,
      [CONTAINER]: `calc(${container1} - ${space3} * 2)`,
    },
    left: {
      default: null,
      [DROP_INDICATOR]: `calc(${space3} - 1px)`,
      [NESTED_DROP_INDICATOR]: 0,
    },
    right: {
      default: null,
      [DROP_INDICATOR]: `calc(${space3} - 1px)`,
      [NESTED_DROP_INDICATOR]: 0,
    },
    paddingTop: {default: null, [FIRST_CHILD]: space3},
  },
  fullscreen: {
    width: {
      default: '100%',
      [EDITOR]: '100%',
      [CONTAINER]: `calc(100% - ${space5} * 2)`,
      [DROP_INDICATOR]: `calc(100% - ${space5} * 2 + 2px) !important`,
      [NESTED_DROP_INDICATOR]: '100% !important',
    },
    maxWidth: {
      default: null,
      [BLOCK]: container1,
      [CONTAINER]: `calc(${container1} - ${space5} * 2)`,
    },
    left: {
      default: null,
      [DROP_INDICATOR]: `calc(${space5} - 1px)`,
      [NESTED_DROP_INDICATOR]: 0,
    },
    right: {
      default: null,
      [DROP_INDICATOR]: `calc(${space5} - 1px)`,
      [NESTED_DROP_INDICATOR]: 0,
    },
    paddingTop: {default: null, [FIRST_CHILD]: space5},
  },
})

const paddingBottomStyles = stylex.create({
  oneLine: {paddingBottom: {default: null, [EDITOR]: 0}},
  inline: {paddingBottom: {default: null, [EDITOR]: space5}},
  fullscreen: {paddingBottom: {default: null, [EDITOR]: space9}},
})

const placeholderStyles = stylex.create({
  root: {
    color: semantic['--sanity-color-input-default-enabled-placeholder'],
  },
})

export function Root(props: CardProps & {isFullscreen: boolean; isOneLine: boolean}) {
  const {isFullscreen, isOneLine, xstyle, ...rest} = props
  return (
    <Card
      {...rest}
      xstyle={[
        rootStyles.root,
        isFullscreen
          ? rootStyles.fullscreen
          : isOneLine
            ? rootStyles.inlineOneLine
            : rootStyles.inline,
        xstyle,
      ]}
    />
  )
}

export function ToolbarCard(props: CardProps) {
  return <Card {...props} xstyle={[toolbarCardStyles.root, props.xstyle]} />
}

export function EditableCard(props: CardProps) {
  return <Card {...props} xstyle={[editableCardStyles.root, props.xstyle]} />
}

/** Where popups the editor opens are placed when they name the `editor` portal. */
export function PortalContainer(props: ComponentProps<'div'>) {
  const {className, style, ...rest} = props
  return <div {...rest} {...sx([portalStyles.root], className, style)} />
}

export function Scroller(props: ComponentProps<typeof ScrollContainer>) {
  const {className, style, ...rest} = props
  return <ScrollContainer {...rest} {...sx([scrollerStyles.root], className, style)} />
}

/**
 * In fullscreen the editable is wrapped in a presence overlay, whose content row this fills so
 * the editable below keeps its `height: 100%` chain intact and stays clickable all the way down.
 * Otherwise it is the scroller's flex child, which must not get a definite height: a flex item's
 * automatic minimum size is then capped to it and the content gets clipped.
 */
export function EditableContent(props: ComponentProps<'div'> & {isFullscreen: boolean}) {
  const {isFullscreen, className, style, ...rest} = props
  return (
    <div
      {...rest}
      {...sx([isFullscreen ? contentStyles.fullscreen : contentStyles.inline], className, style)}
    />
  )
}

export function EditableWrapper(props: CardProps & {isFullscreen: boolean; isOneLine: boolean}) {
  const {isFullscreen, isOneLine, xstyle, ...rest} = props
  return (
    <Card
      {...rest}
      xstyle={[
        wrapperStyles.root,
        isFullscreen ? gutterStyles.fullscreen : gutterStyles.inline,
        isOneLine
          ? paddingBottomStyles.oneLine
          : isFullscreen
            ? paddingBottomStyles.fullscreen
            : paddingBottomStyles.inline,
        xstyle,
      ]}
    />
  )
}

export function PlaceholderWrapper(props: ComponentProps<'span'>) {
  const {className, style, ...rest} = props
  return <span {...rest} {...sx([placeholderStyles.root], className, style)} />
}
