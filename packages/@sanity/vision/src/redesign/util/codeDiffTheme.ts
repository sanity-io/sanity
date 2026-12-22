import {type TagStyle} from '@codemirror/language'
import {type Tag, tags as t} from '@lezer/highlight'
import {type Theme as HighlightsTheme} from '@pierre/highlights/core'

import {getHighlighter} from './highlightSnippet'

export type CodeDiffScheme = 'light' | 'dark'

interface SyntaxRole {
  name: string
  /** The tag the editors' parser gives the token, which picks its color from the editor specs */
  tag: Tag
  /** The TextMate scopes Shiki's grammars give the same token */
  scopes: string[]
}

// JSON keys are strings to the editors' parser, and `null` shares `true` and `false`'s scope in
// Shiki's JSON grammar, so it takes the boolean color the editors leave it without
const SYNTAX_ROLES: SyntaxRole[] = [
  {name: 'string', tag: t.string, scopes: ['string', 'support.type.property-name']},
  {name: 'number', tag: t.number, scopes: ['constant.numeric']},
  {name: 'boolean', tag: t.bool, scopes: ['constant.language']},
  {name: 'escape', tag: t.escape, scopes: ['constant.character.escape']},
  {
    name: 'separator',
    tag: t.separator,
    scopes: ['punctuation.separator.array', 'punctuation.separator.dictionary.pair'],
  },
]

const VISION_SYNTAX_PREFIX = '--vision-syntax-'

const HIGHLIGHT_ROLES: ReadonlyArray<{name: string; tag: Tag}> = [
  {name: 'keyword', tag: t.keyword},
  {name: 'property', tag: t.propertyName},
  {name: 'function', tag: t.function(t.variableName)},
  {name: 'variable', tag: t.standard(t.name)},
  {name: 'constant', tag: t.separator},
  {name: 'number', tag: t.number},
  {name: 'operator', tag: t.operator},
  {name: 'comment', tag: t.comment},
  {name: 'boolean', tag: t.bool},
  {name: 'string', tag: t.string},
]

const HIGHLIGHT_SYNTAX_MAP: Record<string, {color: string}> = {
  'keyword': {color: 'keyword'},
  'keyword.control': {color: 'keyword'},
  'keyword.declaration': {color: 'keyword'},
  'keyword.import': {color: 'keyword'},
  'preproc': {color: 'keyword'},
  'keyword.operator': {color: 'operator'},
  'operator': {color: 'operator'},
  'string.escape': {color: 'operator'},
  'string.regex': {color: 'operator'},
  'string.special': {color: 'operator'},
  'string': {color: 'string'},
  'string.special.symbol': {color: 'string'},
  'text.literal': {color: 'string'},
  'number': {color: 'number'},
  'type': {color: 'number'},
  'type.builtin': {color: 'number'},
  'type.class': {color: 'number'},
  'constructor': {color: 'number'},
  'enum': {color: 'number'},
  'namespace': {color: 'number'},
  'attribute': {color: 'number'},
  'attribute.jsx': {color: 'number'},
  'boolean': {color: 'boolean'},
  'constant.builtin': {color: 'boolean'},
  'variable.special': {color: 'boolean'},
  'property': {color: 'property'},
  'property.json_key': {color: 'property'},
  'tag': {color: 'property'},
  'tag.jsx': {color: 'property'},
  'tag.component.jsx': {color: 'property'},
  'selector': {color: 'property'},
  'function': {color: 'function'},
  'function.definition': {color: 'function'},
  'function.method': {color: 'function'},
  'label': {color: 'function'},
  'variable': {color: 'variable'},
  'variable.parameter': {color: 'variable'},
  'constant': {color: 'constant'},
  'punctuation.delimiter': {color: 'constant'},
  'punctuation.special': {color: 'constant'},
  'comment': {color: 'comment'},
  'comment.doc': {color: 'comment'},
  'hint': {color: 'comment'},
}

function syntaxProperty(role: SyntaxRole): string {
  return `--vision-diff-syntax-${role.name}`
}

/** The name the diffs' highlighter knows Vision's theme for a color scheme by */
export function codeDiffThemeName(scheme: CodeDiffScheme): string {
  return `sanity-vision-${scheme}`
}

/**
 * A TextMate theme whose colors are all custom properties, so it follows every studio theme: the
 * card's colors, and the editors' syntax colors set by `codeDiffSyntaxProperties` on an ancestor
 * of the diff. Only its type differs by scheme, which sets the color scheme the diff's chrome is
 * mixed in (a theme without one counts as dark).
 */
export function createCodeDiffTheme(scheme: CodeDiffScheme) {
  return {
    name: codeDiffThemeName(scheme),
    type: scheme,
    colors: {
      'editor.foreground': 'var(--card-fg-color)',
      'editor.background': 'var(--card-bg-color)',
    },
    tokenColors: SYNTAX_ROLES.map((role) => ({
      scope: role.scopes,
      settings: {foreground: `var(${syntaxProperty(role)})`},
    })),
  }
}

/**
 * A Zed-compatible theme for `@pierre/highlights` whose token colors are CSS custom properties,
 * so it follows every studio theme (light, dark, and custom) without re-tokenizing on theme change.
 */
export function createVisionHighlightTheme(): HighlightsTheme {
  return {
    name: 'sanity-vision',
    appearance: 'light',
    cssVariables: {prefix: VISION_SYNTAX_PREFIX},
    style: {
      syntax: HIGHLIGHT_SYNTAX_MAP,
    },
  }
}

/** The editors' color for each token the diff theme colors, as the properties it reads them from */
export function codeDiffSyntaxProperties(specs: readonly TagStyle[]): Record<string, string> {
  const highlighter = getHighlighter(specs)
  const properties: Record<string, string> = {}
  for (const role of SYNTAX_ROLES) {
    const index = Number.parseInt(highlighter.style([role.tag]) ?? '', 10)
    const color: unknown = Number.isNaN(index) ? undefined : specs[index].color
    // Unset, the property leaves the token in the text color, as the editors do
    if (typeof color === 'string') properties[syntaxProperty(role)] = color
  }
  return properties
}

/**
 * The editors' color for each token the `@pierre/highlights` theme colors, as the custom properties
 * it reads them from.
 */
export function visionSyntaxProperties(specs: readonly TagStyle[]): Record<string, string> {
  const highlighter = getHighlighter(specs)
  const properties: Record<string, string> = {}
  for (const role of HIGHLIGHT_ROLES) {
    const index = Number.parseInt(highlighter.style([role.tag]) ?? '', 10)
    const color: unknown = Number.isNaN(index) ? undefined : specs[index].color
    if (typeof color === 'string') properties[`${VISION_SYNTAX_PREFIX}${role.name}`] = color
  }
  return properties
}
