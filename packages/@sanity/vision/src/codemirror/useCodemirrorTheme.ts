import {HighlightStyle, syntaxHighlighting, type TagStyle} from '@codemirror/language'
import {type Extension} from '@codemirror/state'
import {EditorView} from '@codemirror/view'
import {tags as t} from '@lezer/highlight'
import {useMemo} from 'react'
import {useColorSchemeValue} from 'sanity'

import {
  cardColors as card,
  CODE_FONT_FAMILY,
  syntaxColors as s,
  TEXT_FONT_FAMILY,
} from '../themeTokens'
import {EDITOR_LINE_HEIGHT} from './editorMetrics'

// The explicit return type keeps declaration emit portable (TS2883): without it the inferred
// type references `Extension` from @codemirror/state through a non-portable .pnpm path
export function useCodemirrorTheme(): Extension[] {
  const dark = useColorSchemeValue() === 'dark'
  const cmTheme = useMemo(() => createTheme(dark), [dark])
  const cmHighlight = useMemo(() => syntaxHighlighting(createHighlight()), [])

  return [cmTheme, cmHighlight]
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
        font: 'var(--sui-code-1)',
        lineHeight: 'inherit',
      },

      // The gutter shares the editor's background, set apart only by a subtle border; its line
      // numbers are muted, and the focused editor's active line number takes the text color
      // instead of a background highlight. The border is drawn as a background so that it starts
      // at the first line, below the content's top padding, rather than at the top of the editor
      '.cm-gutters': {
        backgroundColor: card.bg,
        color: card.mutedFg,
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
      '.cm-tooltip-lint': {fontFamily: TEXT_FONT_FAMILY, maxWidth: '520px'},
      '.cm-panel.cm-panel-lint ul [aria-selected]': {backgroundColor: selection},
      '.cm-panel.cm-panel-lint ul [aria-selected] .cm-diagnostic': {color: card.fg},

      // Function documentation on hover and next to completions, and the extract button
      '.cm-vision-function-doc, .cm-vision-extract-button': {
        font: 'var(--sui-body-1)',
        lineHeight: 'inherit',
      },
      '.cm-vision-function-code, .cm-vision-function-doc code': {
        font: 'var(--sui-code-1)',
        lineHeight: 'inherit',
      },
      '.cm-vision-function-note': {color: card.mutedFg},
      '.cm-vision-function-link': {color: card.linkFg},
      '.cm-vision-extract-button:hover, .cm-vision-extract-button:focus-visible': {
        backgroundColor: selection,
      },
      '.cm-tooltip.cm-tooltip-autocomplete > ul': {fontFamily: CODE_FONT_FAMILY},
      '.cm-tooltip.cm-tooltip-autocomplete > ul > li[aria-selected]': {
        backgroundColor: selection,
        color: card.fg,
      },
      '.cm-completionDetail': {color: card.mutedFg, fontStyle: 'normal', marginLeft: '1em'},
    },
    {dark},
  )
}

function createHighlight() {
  return HighlightStyle.define(createHighlightSpecs())
}

/** The editors' syntax colors by highlight tag, which code shown outside an editor uses too */
export function createHighlightSpecs(): TagStyle[] {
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
    {tag: t.invalid, color: card.fg},
  ]
}
