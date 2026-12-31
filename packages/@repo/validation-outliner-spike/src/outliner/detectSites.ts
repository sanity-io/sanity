import {type Node, visitorKeys} from 'oxc-parser'

import {getStaticStringFromExpr} from './contextCurrentUser'
import {getStaticPropertyName, isAstNode, type ModuleScopeAnalysis} from './scope'
import {type OutlinedSiteKind} from './types'

export interface DetectedValidationSite {
  kind: OutlinedSiteKind
  fieldPathHint: string
  /** The AST node representing the callback (ArrowFunctionExpression, FunctionExpression, or Identifier). */
  callbackNode: Node
  /** True when the enclosing Property is shorthand method syntax (`validation(Rule) {}`). */
  isMethodShorthand: boolean
  /** Exact source span to replace in the original module (`prop` for method shorthand, else `callbackNode`). */
  replaceStart: number
  replaceEnd: number
  /** Property key name when `isMethodShorthand` is true (`'validation'` or `'isUnique'`). */
  propertyKeyName: string
}

function unwrapExpression(node: Node): Node {
  let curr = node
  while (
    curr.type === 'ParenthesizedExpression' ||
    curr.type === 'TSAsExpression' ||
    curr.type === 'TSSatisfiesExpression' ||
    curr.type === 'TSNonNullExpression' ||
    curr.type === 'TSTypeAssertion'
  ) {
    curr = curr.expression
  }
  return curr
}

export function getStaticStringProperty(objNode: Node, propName: string): string | null {
  if (objNode.type !== 'ObjectExpression') {
    return null
  }
  for (const prop of objNode.properties) {
    if (prop.type !== 'Property') continue
    if (getStaticPropertyName(prop) !== propName) continue
    const value = unwrapExpression(prop.value)
    if (value.type === 'Literal' && typeof value.value === 'string') return value.value
  }
  return null
}

const SCHEMA_SIBLING_KEYS = new Set([
  'annotations',
  'components',
  'fields',
  'hidden',
  'icon',
  'lists',
  'marks',
  'name',
  'of',
  'options',
  'preview',
  'readOnly',
  'styles',
  'title',
  'to',
  'type',
])

const SANITY_DEFINE_HELPERS = new Set(['defineArrayMember', 'defineField', 'defineType', 'typed'])

function isSchemaLikeObject(objNode: Node, parentNode: Node | null): boolean {
  if (objNode.type !== 'ObjectExpression') {
    return false
  }
  if (
    parentNode?.type === 'CallExpression' &&
    parentNode.callee.type === 'Identifier' &&
    SANITY_DEFINE_HELPERS.has(parentNode.callee.name)
  ) {
    return true
  }
  let hasSpread = false
  for (const prop of objNode.properties) {
    if (prop.type === 'SpreadElement') {
      hasSpread = true
      continue
    }
    const key = getStaticPropertyName(prop)
    if (key && SCHEMA_SIBLING_KEYS.has(key)) {
      return true
    }
  }
  return hasSpread
}

function isCallbackCandidate(node: Node): boolean {
  if (node.type === 'ArrowFunctionExpression' || node.type === 'FunctionExpression') {
    return true
  }
  if (node.type === 'Identifier' && node.name !== 'undefined') {
    return true
  }
  return false
}

/** The name of a property, also when a constant holds it: `const KEY = 'hidden'`, `{[KEY]: …}`. */
export function getSchemaKeyName(prop: Node, analysis: ModuleScopeAnalysis): string | null {
  if (prop.type !== 'Property') return null
  const scope = analysis.nodeToScope.get(prop.key) ?? analysis.moduleScope
  return (
    getStaticPropertyName(prop) ??
    (prop.computed ? getStaticStringFromExpr(prop.key, analysis, scope) : null)
  )
}

export function detectValidationSites(analysis: ModuleScopeAnalysis): DetectedValidationSite[] {
  const sites: DetectedValidationSite[] = []
  const pathSegments: string[] = []

  function buildHint(suffix?: string): string {
    const parts = suffix ? [...pathSegments, suffix] : [...pathSegments]
    return parts.length > 0 ? parts.join('.') : '<anonymous>'
  }

  function visit(node: Node, parent: Node | null, insideExcludedUiProp: boolean): void {
    if (insideExcludedUiProp) {
      return
    }
    if (node.type === 'JSXElement' || node.type === 'JSXFragment') {
      return
    }
    if (
      node.type === 'TSTypeAnnotation' ||
      node.type === 'TSInterfaceDeclaration' ||
      node.type === 'TSTypeAliasDeclaration'
    ) {
      return
    }

    if (node.type === 'ObjectExpression') {
      const objName = getStaticStringProperty(node, 'name')
      const objType = getStaticStringProperty(node, 'type')
      const segment = objName ?? objType
      if (segment) {
        pathSegments.push(segment)
      }

      const schemaObj = isSchemaLikeObject(node, parent)

      for (const prop of node.properties) {
        if (prop.type === 'SpreadElement') {
          visit(prop.argument, prop, false)
          continue
        }
        if (prop.type !== 'Property') {
          continue
        }
        const keyName = getSchemaKeyName(prop, analysis)

        if (keyName === 'preview' || keyName === 'components') {
          continue
        }

        if (keyName === 'validation' && schemaObj) {
          const valNode = unwrapExpression(prop.value)
          if (prop.method && valNode.type === 'FunctionExpression') {
            sites.push({
              kind: 'validation',
              fieldPathHint: buildHint('validation'),
              callbackNode: valNode,
              isMethodShorthand: true,
              replaceStart: prop.start,
              replaceEnd: prop.end,
              propertyKeyName: 'validation',
            })
            continue
          }
          if (valNode.type === 'ArrayExpression') {
            valNode.elements.forEach((elem, index) => {
              if (!elem) return
              const unwrapped = unwrapExpression(elem)
              if (isCallbackCandidate(unwrapped)) {
                sites.push({
                  kind: 'validation-item',
                  fieldPathHint: buildHint(`validation[${index}]`),
                  callbackNode: unwrapped,
                  isMethodShorthand: false,
                  replaceStart: elem.start,
                  replaceEnd: elem.end,
                  propertyKeyName: 'validation',
                })
              }
            })
            continue
          }
          if (isCallbackCandidate(valNode)) {
            sites.push({
              kind: 'validation',
              fieldPathHint: buildHint('validation'),
              callbackNode: valNode,
              isMethodShorthand: false,
              replaceStart: prop.value.start,
              replaceEnd: prop.value.end,
              propertyKeyName: 'validation',
            })
            continue
          }
        }

        if (keyName === 'options' && schemaObj) {
          const optObj = unwrapExpression(prop.value)
          if (optObj.type === 'ObjectExpression') {
            for (const optProp of optObj.properties) {
              if (optProp.type !== 'Property') continue
              const optKey = getSchemaKeyName(optProp, analysis)
              if (optKey === 'isUnique') {
                const fnNode = unwrapExpression(optProp.value)
                if (optProp.method && fnNode.type === 'FunctionExpression') {
                  sites.push({
                    kind: 'slug-isUnique',
                    fieldPathHint: buildHint('options.isUnique'),
                    callbackNode: fnNode,
                    isMethodShorthand: true,
                    replaceStart: optProp.start,
                    replaceEnd: optProp.end,
                    propertyKeyName: 'isUnique',
                  })
                } else if (isCallbackCandidate(fnNode)) {
                  sites.push({
                    kind: 'slug-isUnique',
                    fieldPathHint: buildHint('options.isUnique'),
                    callbackNode: fnNode,
                    isMethodShorthand: false,
                    replaceStart: optProp.value.start,
                    replaceEnd: optProp.value.end,
                    propertyKeyName: 'isUnique',
                  })
                }
              }
            }
          }
        }

        visit(prop.value, prop, false)
      }

      if (segment) {
        pathSegments.pop()
      }
      return
    }

    const keys = visitorKeys[node.type]
    if (!keys) return
    for (const key of keys) {
      if (
        key === 'typeAnnotation' ||
        key === 'returnType' ||
        key === 'typeParameters' ||
        key === 'typeArguments'
      ) {
        continue
      }
      const child: unknown = Reflect.get(node, key)
      if (Array.isArray(child)) {
        for (const item of child) {
          if (isAstNode(item)) visit(item, node, false)
        }
      } else if (isAstNode(child)) {
        visit(child, node, false)
      }
    }
  }

  visit(analysis.program, null, false)
  return sites
}
