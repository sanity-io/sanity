import * as stylex from '@stylexjs/stylex'
import {type ElementType, type ReactNode} from 'react'
import {refractor} from 'refractor/core'

import {sx} from '../sx'
import {syntaxColor} from './tones.styles'

interface HastText {
  type: 'text'
  value: string
}

interface HastElement {
  type: 'element'
  tagName: string
  properties?: {className?: string[]}
  children: HastNode[]
}

type HastNode = HastText | HastElement | {type: string}

const styles = stylex.create({
  code: {fontFamily: 'inherit', fontSize: 'inherit', lineHeight: 'inherit'},
})

function renderNode(node: HastNode, key: number): ReactNode {
  if (node.type === 'text') return (node as HastText).value
  if (node.type !== 'element') return null
  const {properties, children, tagName} = node as HastElement
  const types = properties?.className?.filter((name) => name !== 'token') ?? []
  const color = types
    .map((name) => syntaxColor[name.replaceAll('-', '_') as keyof typeof syntaxColor])
    .find(Boolean)
  const Tag = tagName as ElementType
  return (
    <Tag key={key} {...(color ? sx(color) : {})}>
      {children.map(renderNode)}
    </Tag>
  )
}

/**
 * Syntax-highlights `value` as `language`. The token colours are StyleX styles of the theme's
 * syntax colours, so nothing depends on the `token` class names of a stylesheet.
 */
export default function CodeHighlight(props: {language: string; value: string}) {
  const {language, value} = props
  if (!refractor.registered(language)) return <code {...sx(styles.code)}>{value}</code>
  const tree = refractor.highlight(value, language)
  return <code {...sx(styles.code)}>{tree.children.map(renderNode)}</code>
}
