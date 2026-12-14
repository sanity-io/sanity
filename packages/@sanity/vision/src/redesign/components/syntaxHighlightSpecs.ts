import {type TagStyle} from '@codemirror/language'
import {tags as t} from '@lezer/highlight'

/**
 * The editors' syntax colors by highlight tag, as the studio theme's custom properties, so code
 * shown outside an editor follows every theme in either color scheme
 */
export function createSyntaxHighlightSpecs(): TagStyle[] {
  const syntax = (name: string) => `var(--sanity-color-syntax-${name})`
  return [
    {tag: t.keyword, color: syntax('keyword')},
    {
      tag: [t.propertyName, t.name, t.deleted, t.character, t.macroName],
      color: syntax('property'),
    },
    {tag: [t.function(t.variableName), t.labelName], color: syntax('function')},
    {tag: [t.color, t.constant(t.name), t.standard(t.name)], color: syntax('variable')},
    {tag: [t.definition(t.name), t.separator], color: syntax('constant')},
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
      color: syntax('number'),
    },
    {
      tag: [t.operator, t.operatorKeyword, t.url, t.escape, t.regexp, t.link, t.special(t.string)],
      color: syntax('operator'),
    },
    {tag: [t.meta, t.comment], color: syntax('comment')},
    {tag: t.strong, fontWeight: 'bold'},
    {tag: t.emphasis, fontStyle: 'italic'},
    {tag: t.strikethrough, textDecoration: 'line-through'},
    {tag: t.heading, fontWeight: 'bold', color: syntax('property')},
    {tag: [t.atom, t.bool, t.special(t.variableName)], color: syntax('boolean')},
    {tag: [t.processingInstruction, t.string, t.inserted], color: syntax('string')},
    {tag: t.invalid, color: 'var(--card-fg-color)'},
  ]
}
