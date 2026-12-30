import {type Node} from 'oxc-parser'

import {getChildNodes, isClassNode, isFunctionNode} from './astNodes'
import {ValueResolver} from './resolveValue'
import {
  collectSubtreeReferences,
  type ModuleScopeAnalysis,
  resolveBinding,
  type SubtreeReferences,
  unwrapExpression,
} from './scope'

// Of the browser globals, those that neither Node.js nor a worker defines. Others, such as
// `navigator`, exist in some of them, so a `typeof` check on those does not say where code runs.
const WINDOW_ONLY_GLOBALS = new Set<string>([
  'DOMParser',
  'Document',
  'Element',
  'HTMLElement',
  'MutationObserver',
  'Node',
  'Window',
  'document',
  'getComputedStyle',
  'history',
  'matchMedia',
  'window',
])

const EXECUTABLE_STATEMENTS = new Set<string>([
  'BlockStatement',
  'DoWhileStatement',
  'ExpressionStatement',
  'ForInStatement',
  'ForOfStatement',
  'ForStatement',
  'IfStatement',
  'LabeledStatement',
  'SwitchStatement',
  'ThrowStatement',
  'TryStatement',
  'WhileStatement',
])

/** A top-level statement that does something when the module loads, rather than declare or export. */
export function isExecutableStatement(stmt: Node): boolean {
  if (stmt.type === 'ExpressionStatement' && 'directive' in stmt && stmt.directive) return false
  return EXECUTABLE_STATEMENTS.has(stmt.type)
}

function getTypeofOperand(node: Node): string | null {
  const target = unwrapExpression(node)
  if (target.type !== 'UnaryExpression' || target.operator !== 'typeof') return null
  const operand = unwrapExpression(target.argument)
  return operand.type === 'Identifier' ? operand.name : null
}

/** An import that a module calls while it loads. */
export interface CalledImport {
  source: string
  importedName: string
}

/** The value a condition has outside a browser window, or `undefined` when that is not certain. */
function evaluateOutsideWindow(
  test: Node,
  analysis: ModuleScopeAnalysis,
  seen = new Set<Node>(),
): boolean | undefined {
  const node = unwrapExpression(test)
  if (seen.has(node)) return undefined
  seen.add(node)
  if (node.type === 'Literal' && typeof node.value === 'boolean') return node.value
  if (node.type === 'UnaryExpression' && node.operator === '!') {
    const value = evaluateOutsideWindow(node.argument, analysis, seen)
    return value === undefined ? undefined : !value
  }
  if (node.type === 'LogicalExpression' && node.operator !== '??') {
    const sides = [node.left, node.right].map((side) => evaluateOutsideWindow(side, analysis, seen))
    const deciding = node.operator === '||'
    if (sides.includes(deciding)) return deciding
    return sides.includes(undefined) ? undefined : !deciding
  }
  if (node.type === 'BinaryExpression' && /^[!=]==?$/.test(node.operator)) {
    const name = getTypeofOperand(node.left) ?? getTypeofOperand(node.right)
    const literal = [node.left, node.right].find((side) => side.type === 'Literal')
    if (name === null || literal?.type !== 'Literal' || !WINDOW_ONLY_GLOBALS.has(name)) {
      return undefined
    }
    return (literal.value === 'undefined') === node.operator.startsWith('=')
  }
  if (node.type === 'Identifier') {
    // `const isBrowser = typeof window !== 'undefined'` — resolve lexically so shadowed locals
    // or parameters never inherit a module-level browser guard.
    const scope = analysis.nodeToScope.get(node) ?? analysis.moduleScope
    const binding = resolveBinding(scope, node.name)
    if (!binding || binding.mutated) return undefined
    if (binding.kind === 'module-decl') {
      const decl = analysis.declarationByName.get(node.name)
      const {innerNode} = decl ?? {}
      const isEarlierConstant =
        decl?.variableKind === 'const' && innerNode !== undefined && innerNode.end <= node.start
      return isEarlierConstant &&
        innerNode.type === 'VariableDeclarator' &&
        innerNode.id.type === 'Identifier' &&
        innerNode.init
        ? evaluateOutsideWindow(innerNode.init, analysis, seen)
        : undefined
    }
    if (
      binding.kind === 'local-const' &&
      binding.declNode.type === 'VariableDeclarator' &&
      binding.declNode.id.type === 'Identifier' &&
      binding.declNode.init &&
      binding.declNode.end <= node.start
    ) {
      return evaluateOutsideWindow(binding.declNode.init, analysis, seen)
    }
    return undefined
  }
  return undefined
}

function alwaysExits(stmt: Node): boolean {
  if (stmt.type === 'BlockStatement') return stmt.body.some(alwaysExits)
  return stmt.type === 'ReturnStatement' || stmt.type === 'ThrowStatement'
}

/**
 * Collects what a module reads while it loads outside a browser window. Function bodies only count
 * when the module calls the function itself, and code that a `typeof window` check rules out does not
 * count.
 */
export function collectEvaluationReads(
  analysis: ModuleScopeAnalysis,
): Pick<SubtreeReferences, 'memberAccesses' | 'references'> & {calledImports: CalledImport[]} {
  const deferred = new Set<Node>()
  const called = new Set<Node>()
  const calledImports: CalledImport[] = []
  const resolver = new ValueResolver(analysis)

  function visitCallee(callee: Node, isConstructed: boolean): void {
    const written = unwrapExpression(callee)
    if (!isFunctionNode(written) && !isClassNode(written)) visit(written)

    for (const value of resolver.resolve(callee, analysis)) {
      if (value.kind === 'external') calledImports.push(value)
      else if (value.kind === 'function' || (value.kind === 'class' && isConstructed)) {
        visit(value.node, true)
      }
    }
  }

  function visitUnless(isSkipped: boolean, node: Node): void {
    if (isSkipped) deferred.add(node)
    else visit(node)
  }

  function visit(node: Node, isCalled = false): void {
    if (isFunctionNode(node) || isClassNode(node)) {
      if (called.has(node)) return
      if (isCalled) {
        called.add(node)
        deferred.delete(node)
      } else if (isFunctionNode(node)) {
        deferred.add(node)
        return
      }
    }
    if (isClassNode(node)) {
      if (node.superClass) {
        if (isCalled) visitCallee(node.superClass, true)
        else visit(node.superClass)
      }
      for (const member of node.body.body) {
        if (member.type === 'PropertyDefinition' && !member.static && member.value) {
          if (member.computed) visit(member.key)
          if (isCalled) {
            deferred.delete(member.value)
            visit(member.value)
          } else {
            deferred.add(member.value)
          }
        } else if (member.type === 'MethodDefinition') {
          if (member.computed) visit(member.key)
          visit(member.value, isCalled && member.kind === 'constructor')
        } else {
          getChildNodes(member).forEach((child) => visit(child))
        }
      }
      return
    }
    if (node.type === 'BlockStatement') {
      for (const [index, stmt] of node.body.entries()) {
        visit(stmt)
        if (
          stmt.type === 'IfStatement' &&
          evaluateOutsideWindow(stmt.test, analysis) &&
          alwaysExits(stmt.consequent)
        ) {
          node.body.slice(index + 1).forEach((rest) => deferred.add(rest))
          return
        }
      }
      return
    }
    if (node.type === 'CallExpression' || node.type === 'NewExpression') {
      visitCallee(node.callee, node.type === 'NewExpression')
      node.arguments.forEach((argument) => visit(argument))
      return
    }
    if (node.type === 'UnaryExpression' && node.operator === 'typeof') {
      const operand = unwrapExpression(node.argument)
      if (operand.type === 'Identifier') deferred.add(node.argument)
      else visit(node.argument)
      return
    }
    if (node.type === 'IfStatement' || node.type === 'ConditionalExpression') {
      visit(node.test)
      const value = evaluateOutsideWindow(node.test, analysis)
      visitUnless(value === false, node.consequent)
      if (node.alternate) visitUnless(value === true, node.alternate)
      return
    }
    if (node.type === 'LogicalExpression' && node.operator !== '??') {
      visit(node.left)
      const isDecided = evaluateOutsideWindow(node.left, analysis) === (node.operator === '||')
      visitUnless(isDecided, node.right)
      return
    }
    getChildNodes(node).forEach((child) => visit(child))
  }

  visit(analysis.program)

  const isDeferred = (node: Node) =>
    [...deferred].some((span) => node.start >= span.start && node.end <= span.end)
  const all = collectSubtreeReferences(analysis.program, analysis)
  return {
    references: all.references.filter((ref) => !isDeferred(ref.node)),
    memberAccesses: all.memberAccesses.filter((access) => !isDeferred(access.node)),
    calledImports,
  }
}
