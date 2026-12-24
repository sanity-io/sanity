import {
  type ArrowFunctionExpression,
  type Function as OxcFunction,
  type MethodDefinition,
  type Node,
  type PropertyDefinition,
  visitorKeys,
} from 'oxc-parser'

import {getStaticStringKey, isAstNode} from './scope'

export type FunctionNode = ArrowFunctionExpression | OxcFunction
export type ClassNode = Extract<Node, {type: 'ClassDeclaration' | 'ClassExpression'}>

export function getChildNodes(node: Node): Node[] {
  const children: Node[] = []
  for (const key of visitorKeys[node.type] ?? []) {
    const child: unknown = Reflect.get(node, key)
    for (const item of Array.isArray(child) ? child : [child]) {
      if (isAstNode(item)) children.push(item)
    }
  }
  return children
}

export function isFunctionNode(node: Node): node is FunctionNode {
  return (
    node.type === 'ArrowFunctionExpression' ||
    node.type === 'FunctionDeclaration' ||
    node.type === 'FunctionExpression'
  )
}

/** The parameters that take arguments, so without the type of `this` in `function (this: void, a) {}`. */
export function getParameters({params}: FunctionNode): FunctionNode['params'] {
  const [first] = params
  return first?.type === 'Identifier' && first.name === 'this' ? params.slice(1) : params
}

export function isClassNode(node: Node): node is ClassNode {
  return node.type === 'ClassDeclaration' || node.type === 'ClassExpression'
}

type MemberNode =
  | MethodDefinition
  | PropertyDefinition
  | Extract<Node, {type: 'MemberExpression' | 'Property'}>

export function getMemberName(node: MemberNode): string | null {
  const key = node.type === 'MemberExpression' ? node.property : node.key
  if (!node.computed && key.type === 'Identifier') return key.name
  return getStaticStringKey(key)
}

/** The expressions that calling `fn` can hand back, without those of functions inside it. */
export function getReturnedNodes(fn: FunctionNode): Node[] {
  if (fn.type === 'ArrowFunctionExpression' && fn.expression) return [fn.body]
  const returned: Node[] = []
  const walk = (node: Node): void => {
    if (isFunctionNode(node) || isClassNode(node)) return
    if (node.type === 'ReturnStatement' && node.argument) returned.push(node.argument)
    getChildNodes(node).forEach(walk)
  }
  if (fn.body) walk(fn.body)
  return returned
}
