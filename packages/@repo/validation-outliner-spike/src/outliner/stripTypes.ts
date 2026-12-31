import {type Node, visitorKeys} from 'oxc-parser'
import {RolldownMagicString} from 'rolldown'

export interface Span {
  start: number
  end: number
}

const TS_TYPE_ONLY_NODES = new Set<string>([
  'TSDeclareFunction',
  'TSExportAssignment',
  'TSImportEqualsDeclaration',
  'TSInterfaceDeclaration',
  'TSModuleDeclaration',
  'TSTypeAliasDeclaration',
])

const WRAPPER_TS_NODES = new Set<string>([
  'TSAsExpression',
  'TSInstantiationExpression',
  'TSNonNullExpression',
  'TSSatisfiesExpression',
  'TSTypeAssertion',
])

function isAstNode(value: unknown): value is Node {
  return (
    typeof value === 'object' && value !== null && 'type' in value && typeof value.type === 'string'
  )
}

function addSpan(spans: Span[], start: number, end: number): void {
  if (end > start) {
    spans.push({start, end})
  }
}

function findOptionalQuestionMark(source: string, fromIndex: number, limitIndex: number): number {
  for (let i = limitIndex - 1; i >= fromIndex; i--) {
    const ch = source.charCodeAt(i)
    if (ch === 63 /* '?' */) {
      return i
    }
  }
  return -1
}

function mergeSpans(spans: Span[]): Span[] {
  if (spans.length === 0) {
    return []
  }
  const sorted = spans.toSorted((a, b) => a.start - b.start || a.end - b.end)
  const merged: Span[] = [{start: sorted[0].start, end: sorted[0].end}]
  for (let i = 1; i < sorted.length; i++) {
    const prev = merged[merged.length - 1]
    const curr = sorted[i]
    if (curr.start <= prev.end) {
      if (curr.end > prev.end) {
        prev.end = curr.end
      }
    } else {
      merged.push({start: curr.start, end: curr.end})
    }
  }
  return merged
}

function collectTypeRemovalSpans(
  root: Node,
  source: string,
  minStart = 0,
  maxEnd = source.length,
): Span[] {
  const spans: Span[] = []

  function inRange(node: {start: number; end: number}): boolean {
    return node.end > minStart && node.start < maxEnd
  }

  function visit(node: Node): void {
    if (!inRange(node)) {
      return
    }

    if (TS_TYPE_ONLY_NODES.has(node.type) || (node.type === 'TSEnumDeclaration' && node.declare)) {
      addSpan(spans, Math.max(minStart, node.start), Math.min(maxEnd, node.end))
      return
    }

    if (node.type === 'TSAsExpression' || node.type === 'TSSatisfiesExpression') {
      addSpan(spans, node.expression.end, node.end)
      visit(node.expression)
      return
    }

    if (node.type === 'TSNonNullExpression') {
      addSpan(spans, node.expression.end, node.end)
      visit(node.expression)
      return
    }

    if (node.type === 'TSInstantiationExpression') {
      addSpan(spans, node.typeArguments.start, node.end)
      visit(node.expression)
      return
    }

    if (node.type === 'TSTypeAssertion') {
      addSpan(spans, node.start, node.expression.start)
      visit(node.expression)
      return
    }

    if (
      node.type === 'ArrowFunctionExpression' ||
      node.type === 'FunctionExpression' ||
      node.type === 'FunctionDeclaration'
    ) {
      if (node.typeParameters) {
        addSpan(spans, node.typeParameters.start, node.typeParameters.end)
      }
      if (node.returnType) {
        addSpan(spans, node.returnType.start, node.returnType.end)
      }

      // Drop TypeScript `this:` parameter if present as first param
      const params = node.params
      if (params.length > 0 && params[0].type === 'Identifier' && params[0].name === 'this') {
        const firstParam = params[0]
        if (params.length > 1) {
          addSpan(spans, firstParam.start, params[1].start)
        } else {
          addSpan(spans, firstParam.start, firstParam.end)
        }
      }
    }

    if (
      (node.type === 'CallExpression' ||
        node.type === 'NewExpression' ||
        node.type === 'TaggedTemplateExpression') &&
      'typeArguments' in node &&
      node.typeArguments
    ) {
      addSpan(spans, node.typeArguments.start, node.typeArguments.end)
    }

    const maybeOptNode = node as Node & {
      optional?: boolean
      name?: string
      typeAnnotation?: {start: number; end: number} | null
    }
    if (
      maybeOptNode.optional === true &&
      (node.type === 'Identifier' ||
        node.type === 'ObjectPattern' ||
        node.type === 'ArrayPattern' ||
        node.type === 'RestElement')
    ) {
      const searchStart =
        node.type === 'Identifier' && typeof maybeOptNode.name === 'string'
          ? node.start + maybeOptNode.name.length
          : node.start
      const limit = maybeOptNode.typeAnnotation ? maybeOptNode.typeAnnotation.start : node.end
      const qIdx = findOptionalQuestionMark(source, searchStart, limit)
      if (qIdx !== -1) {
        addSpan(spans, qIdx, qIdx + 1)
      }
    }

    if ('typeAnnotation' in node && node.typeAnnotation && !WRAPPER_TS_NODES.has(node.type)) {
      addSpan(spans, node.typeAnnotation.start, node.typeAnnotation.end)
    }

    const keys = visitorKeys[node.type]
    if (!keys) {
      return
    }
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
          if (isAstNode(item)) {
            visit(item)
          }
        }
      } else if (isAstNode(child)) {
        visit(child)
      }
    }
  }

  visit(root)

  const clamped: Span[] = []
  for (const s of spans) {
    const start = Math.max(s.start, minStart)
    const end = Math.min(s.end, maxEnd)
    if (end > start) {
      clamped.push({start, end})
    }
  }
  return mergeSpans(clamped)
}

export function stripTypesFromSlice(
  root: Node,
  source: string,
  sliceStart: number,
  sliceEnd: number,
): string {
  const spans = collectTypeRemovalSpans(root, source, sliceStart, sliceEnd)
  if (spans.length === 0) {
    return source.slice(sliceStart, sliceEnd)
  }
  const ms = new RolldownMagicString(source)
  for (const span of spans) {
    ms.remove(span.start, span.end)
  }
  return ms.snip(sliceStart, sliceEnd).toString()
}
