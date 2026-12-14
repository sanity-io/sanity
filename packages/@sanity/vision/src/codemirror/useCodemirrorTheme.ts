import {HighlightStyle, syntaxHighlighting, type TagStyle} from '@codemirror/language'
import {type Extension} from '@codemirror/state'
import {EditorView} from '@codemirror/view'
import {tags as t} from '@lezer/highlight'
import {useMemo} from 'react'

import {EDITOR_LINE_HEIGHT} from './editorMetrics'

// The explicit return type keeps declaration emit portable (TS2883): without it the inferred
// type references `Extension` from @codemirror/state through a non-portable .pnpm path
export function useCodemirrorTheme(dark: boolean): Extension[] {
  const cmTheme = useMemo(() => createTheme(dark), [dark])
  const cmHighlight = useMemo(() => syntaxHighlighting(createHighlight()), [])

  return [cmTheme, cmHighlight]
}

/** The studio theme's tokens, as the custom properties the Sanity theme sets them on */
const card = {
  fg: 'var(--card-fg-color)',
  bg: 'var(--card-bg-color)',
  border: 'var(--card-border-color)',
  muted: {fg: 'var(--card-muted-fg-color)'},
  link: {fg: 'var(--card-link-fg-color)'},
}
const fonts = {
  code: {family: 'var(--sui-mono)', size: 'var(--sanity-font-code-1-font-size)'},
  text: {family: 'var(--sui-sans)', size: 'var(--sanity-font-text-1-font-size)'},
}

function createTheme(dark: boolean) {
  // The editors render inside a studio card, so its tokens follow the theme, custom ones too
  const cursor = 'var(--card-focus-ring-color)'
  const selection = 'color-mix(in srgb, var(--card-focus-ring-color) 22%, transparent)'

  return EditorView.theme(
    {
      '&': {
        color: card.fg,
        backgroundColor: card.bg,
      },

      '.cm-content': {
        caretColor: cursor,
      },

      '.cm-scroller': {
        lineHeight: String(EDITOR_LINE_HEIGHT),
      },

      '.cm-editor': {
        fontFamily: fonts.code.family,
        fontSize: fonts.code.size,
        lineHeight: 'inherit',
      },

      // The gutter shares the editor's background, set apart only by a subtle border; its line
      // numbers are muted, and the focused editor's active line number takes the text color
      // instead of a background highlight. The border is drawn as a background so that it starts
      // at the first line, below the content's top padding, rather than at the top of the editor
      '.cm-gutters': {
        backgroundColor: card.bg,
        color: card.muted.fg,
        border: 'none',
        borderRight: '1px solid transparent',
        backgroundImage: `linear-gradient(${card.border}, ${card.border})`,
        backgroundOrigin: 'border-box',
        backgroundPosition: 'right bottom',
        backgroundRepeat: 'no-repeat',
        backgroundSize: '1px calc(100% - var(--vision-editor-content-padding-top, 0px))',
      },
      '.cm-activeLineGutter': {backgroundColor: 'transparent'},
      '&.cm-focused .cm-activeLineGutter': {color: card.fg},

      '.cm-cursor, .cm-dropCursor': {borderLeftColor: cursor},
      '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
        backgroundColor: selection,
      },

      '.cm-panels': {backgroundColor: card.bg, color: card.fg},
      '.cm-panels.cm-panels-top': {borderBottom: `2px solid ${card.border}`},
      '.cm-panels.cm-panels-bottom': {borderTop: `2px solid ${card.border}`},

      // Lint diagnostics hover tooltips and the lint panel's entries
      '.cm-tooltip': {
        backgroundColor: card.bg,
        color: card.fg,
        border: `1px solid ${card.border}`,
        borderRadius: '3px',
      },
      // Rule messages quote whole rewrites of the query; wrap them rather than span the screen
      // (in a hover tooltip the lint content is a section of the shared tooltip element)
      '.cm-tooltip-lint': {fontFamily: fonts.text.family, maxWidth: '520px'},
      '.cm-panel.cm-panel-lint ul [aria-selected]': {backgroundColor: selection},
      '.cm-panel.cm-panel-lint ul [aria-selected] .cm-diagnostic': {color: card.fg},

      // Function documentation on hover and next to completions, and the extract button
      '.cm-vision-function-doc, .cm-vision-extract-button': {
        fontFamily: fonts.text.family,
        fontSize: fonts.text.size,
      },
      '.cm-vision-function-code, .cm-vision-function-doc code': {
        fontFamily: fonts.code.family,
        fontSize: fonts.code.size,
      },
      '.cm-vision-function-note': {color: card.muted.fg},
      '.cm-vision-function-link': {color: card.link.fg},
      '.cm-vision-extract-button:hover, .cm-vision-extract-button:focus-visible': {
        backgroundColor: selection,
      },
      '.cm-tooltip.cm-tooltip-autocomplete > ul': {fontFamily: fonts.code.family},
      '.cm-tooltip.cm-tooltip-autocomplete > ul > li[aria-selected]': {
        backgroundColor: selection,
        color: card.fg,
      },
      '.cm-completionDetail': {color: card.muted.fg, fontStyle: 'normal', marginLeft: '1em'},
    },
    {dark},
  )
}

function createHighlight() {
  return HighlightStyle.define(createHighlightSpecs())
}

/** The editors' syntax colors by highlight tag, which code shown outside an editor uses too */
export function createHighlightSpecs(): TagStyle[] {
  return highlightSpecs
}

const highlightSpecs = buildHighlightSpecs()

function buildHighlightSpecs(): TagStyle[] {
  const c = {fg: 'var(--card-fg-color)'}
  const s = {
    keyword: 'var(--sanity-color-syntax-keyword)',
    property: 'var(--sanity-color-syntax-property)',
    function: 'var(--sanity-color-syntax-function)',
    variable: 'var(--sanity-color-syntax-variable)',
    constant: 'var(--sanity-color-syntax-constant)',
    number: 'var(--sanity-color-syntax-number)',
    operator: 'var(--sanity-color-syntax-operator)',
    comment: 'var(--sanity-color-syntax-comment)',
    boolean: 'var(--sanity-color-syntax-boolean)',
    string: 'var(--sanity-color-syntax-string)',
  }
  return [
    {tag: t.keyword, color: s.keyword},
    {tag: [t.propertyName, t.name, t.deleted, t.character, t.macroName], color: s.property},
    {tag: [t.function(t.variableName), t.labelName], color: s.function},
    {tag: [t.color, t.constant(t.name), t.standard(t.name)], color: s.variable},
    {tag: [t.definition(t.name), t.separator], color: s.constant},
    {
      tag: [
        t.typeName,
        t.className,
        t.number,
        t.changed,
        t.annotation,
        t.modifier,
        t.self,
        t.namespace,
      ],
      color: s.number,
    },
    {
      tag: [t.operator, t.operatorKeyword, t.url, t.escape, t.regexp, t.link, t.special(t.string)],
      color: s.operator,
    },
    {tag: [t.meta, t.comment], color: s.comment},
    {tag: t.strong, fontWeight: 'bold'},
    {tag: t.emphasis, fontStyle: 'italic'},
    {tag: t.strikethrough, textDecoration: 'line-through'},
    {tag: t.heading, fontWeight: 'bold', color: s.property},
    {tag: [t.atom, t.bool, t.special(t.variableName)], color: s.boolean},
    {tag: [t.processingInstruction, t.string, t.inserted], color: s.string},
    {tag: t.invalid, color: c.fg},
  ]
}
