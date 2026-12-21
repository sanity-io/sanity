import {parseSync} from 'oxc-parser'

import {BANNED_BROWSER_GLOBALS, BANNED_JSX_EXTENSIONS, classifyBannedImport} from './policy.mjs'

export type BoundaryViolationKind =
  | 'ui-import'
  | 'studio-import'
  | 'asset-import'
  | 'jsx-syntax'
  | 'current-user'
  | 'browser-global'
  | 'parse-error'

export interface BoundaryViolation {
  file: string
  kind: BoundaryViolationKind
  message: string
  line: number
  column: number
  specifier?: string
  importerChain?: string[]
}

interface AstNode {
  type: string
  start?: number
  end?: number
  [key: string]: unknown
}

function isAstNode(value: unknown): value is AstNode {
  return typeof value === 'object' && value !== null && 'type' in value
}

function getLineAndColumn(source: string, offset = 0): {line: number; column: number} {
  const clamped = Math.max(0, Math.min(offset, source.length))
  let line = 1
  let lastNewline = -1
  for (let i = 0; i < clamped; i++) {
    if (source.charCodeAt(i) === 10) {
      line += 1
      lastNewline = i
    }
  }
  return {
    line,
    column: clamped - lastNewline,
  }
}

function collectPatternNames(pattern: unknown, target: Set<string>): void {
  if (!isAstNode(pattern)) return
  switch (pattern.type) {
    case 'Identifier':
      if (typeof pattern.name === 'string') {
        target.add(pattern.name)
      }
      return
    case 'ObjectPattern':
      if (Array.isArray(pattern.properties)) {
        for (const prop of pattern.properties) {
          if (isAstNode(prop)) {
            collectPatternNames(prop.type === 'RestElement' ? prop.argument : prop.value, target)
          }
        }
      }
      return
    case 'ArrayPattern':
      if (Array.isArray(pattern.elements)) {
        for (const el of pattern.elements) {
          collectPatternNames(el, target)
        }
      }
      return
    case 'AssignmentPattern':
      collectPatternNames(pattern.left, target)
      return
    case 'RestElement':
      collectPatternNames(pattern.argument, target)
      return
    case 'TSParameterProperty':
      collectPatternNames(pattern.parameter, target)
      return
    default:
      return
  }
}

const FUNCTION_NODE_TYPES = new Set([
  'FunctionDeclaration',
  'FunctionExpression',
  'ArrowFunctionExpression',
  'StaticBlock',
  'TSModuleBlock',
])

/** `var` hoists to the enclosing function, so it is bound before any earlier reference runs. */
function collectHoistedVarNames(node: unknown, target: Set<string>): void {
  if (Array.isArray(node)) {
    for (const item of node) collectHoistedVarNames(item, target)
    return
  }
  if (!isAstNode(node)) return
  if (FUNCTION_NODE_TYPES.has(node.type) || node.declare === true) return
  if (
    node.type === 'VariableDeclaration' &&
    node.kind === 'var' &&
    Array.isArray(node.declarations)
  ) {
    for (const decl of node.declarations) {
      if (isAstNode(decl)) collectPatternNames(decl.id, target)
    }
  }
  for (const [key, value] of Object.entries(node)) {
    if (key === 'type' || key === 'start' || key === 'end') continue
    collectHoistedVarNames(value, target)
  }
}

function collectBlockDeclarations(
  node: AstNode,
  blockScope: Set<string>,
  fnScope: Set<string>,
): void {
  const body = Array.isArray(node.body) ? node.body : [node.body]
  for (const stmt of body) {
    if (!isAstNode(stmt)) continue
    if (stmt.declare === true) continue
    if (stmt.type === 'VariableDeclaration') {
      const target = stmt.kind === 'var' ? fnScope : blockScope
      if (Array.isArray(stmt.declarations)) {
        for (const decl of stmt.declarations) {
          if (isAstNode(decl)) {
            collectPatternNames(decl.id, target)
          }
        }
      }
    } else if (stmt.type === 'FunctionDeclaration' && isAstNode(stmt.id)) {
      if (typeof stmt.id.name === 'string') {
        blockScope.add(stmt.id.name)
      }
    } else if (
      (stmt.type === 'TSEnumDeclaration' ||
        stmt.type === 'TSModuleDeclaration' ||
        stmt.type === 'TSImportEqualsDeclaration') &&
      isAstNode(stmt.id) &&
      stmt.id.type === 'Identifier' &&
      typeof stmt.id.name === 'string'
    ) {
      blockScope.add(stmt.id.name)
    } else if (stmt.type === 'ClassDeclaration' && isAstNode(stmt.id)) {
      if (typeof stmt.id.name === 'string') {
        blockScope.add(stmt.id.name)
      }
    } else if (stmt.type === 'ImportDeclaration' && Array.isArray(stmt.specifiers)) {
      for (const spec of stmt.specifiers) {
        if (isAstNode(spec) && isAstNode(spec.local) && typeof spec.local.name === 'string') {
          blockScope.add(spec.local.name)
        }
      }
    } else if (stmt.type === 'ExportNamedDeclaration' && isAstNode(stmt.declaration)) {
      collectBlockDeclarations(
        {type: 'BlockStatement', body: [stmt.declaration]},
        blockScope,
        fnScope,
      )
    } else if (stmt.type === 'ExportDefaultDeclaration' && isAstNode(stmt.declaration)) {
      if (
        (stmt.declaration.type === 'FunctionDeclaration' ||
          stmt.declaration.type === 'ClassDeclaration') &&
        isAstNode(stmt.declaration.id) &&
        typeof stmt.declaration.id.name === 'string'
      ) {
        blockScope.add(stmt.declaration.id.name)
      }
    }
  }
}

function collectEnumMemberNames(node: AstNode): Set<string> {
  const names = new Set<string>()
  const body = isAstNode(node.body) ? node.body : node
  if (!Array.isArray(body.members)) return names
  for (const member of body.members) {
    if (!isAstNode(member) || !isAstNode(member.id)) continue
    const key = member.id.type === 'Identifier' ? member.id.name : member.id.value
    if (typeof key === 'string') names.add(key)
  }
  return names
}

function isPatternNode(nodeType: string): boolean {
  return (
    nodeType === 'ObjectPattern' ||
    nodeType === 'ArrayPattern' ||
    nodeType === 'RestElement' ||
    nodeType === 'AssignmentPattern'
  )
}

const RUNTIME_TS_NODE_TYPES = new Set([
  'TSInstantiationExpression',
  'TSEnumDeclaration',
  'TSEnumBody',
  'TSEnumMember',
  'TSModuleDeclaration',
  'TSModuleBlock',
  'TSParameterProperty',
  'TSImportEqualsDeclaration',
  'TSExternalModuleReference',
])

function isTypeScriptTypeNode(nodeType: string): boolean {
  return (
    nodeType.startsWith('TS') &&
    nodeType !== 'TSAsExpression' &&
    nodeType !== 'TSSatisfiesExpression' &&
    nodeType !== 'TSNonNullExpression' &&
    nodeType !== 'TSTypeAssertion' &&
    !RUNTIME_TS_NODE_TYPES.has(nodeType)
  )
}

/**
 * Runs Mode 1 AST boundary enforcement on a single module (`*.validation.*` or
 * any local helper module imported into the validation bundle graph).
 */
export function analyzeValidationModule(file: string, source: string): BoundaryViolation[] {
  const violations: BoundaryViolation[] = []

  const lower = file.toLowerCase()
  if (BANNED_JSX_EXTENSIONS.some((ext) => lower.endsWith(ext))) {
    violations.push({
      file,
      kind: 'jsx-syntax',
      message: `Validation boundary modules must use .ts/.mts/.js/.mjs, not JSX/TSX (${file}).`,
      line: 1,
      column: 1,
    })
  }

  const parsed = parseSync(file, source, {sourceType: 'module'})

  if (parsed.errors.length > 0) {
    for (const error of parsed.errors) {
      violations.push({
        file,
        kind: 'parse-error',
        message: error.message,
        line: 1,
        column: 1,
      })
    }
    return violations
  }

  // 1. Check static value imports & re-exports using oxc-parser's module metadata
  for (const staticImport of parsed.module.staticImports) {
    const specifier = staticImport.moduleRequest.value
    const hasRuntimeEntry =
      staticImport.entries.length === 0 || staticImport.entries.some((entry) => !entry.isType)
    if (!hasRuntimeEntry) continue

    const classification = classifyBannedImport(specifier)
    if (classification.banned) {
      const {line, column} = getLineAndColumn(source, staticImport.start)
      violations.push({
        file,
        kind:
          classification.kind === 'asset-import'
            ? 'asset-import'
            : classification.kind === 'studio-package'
              ? 'studio-import'
              : classification.kind === 'jsx-module'
                ? 'jsx-syntax'
                : 'ui-import',
        message: classification.reason,
        specifier,
        line,
        column,
      })
    }
  }

  for (const staticExport of parsed.module.staticExports) {
    for (const entry of staticExport.entries) {
      const specifier = entry.moduleRequest?.value
      if (!specifier || entry.isType) continue

      const classification = classifyBannedImport(specifier)
      if (classification.banned) {
        const {line, column} = getLineAndColumn(source, staticExport.start)
        violations.push({
          file,
          kind:
            classification.kind === 'asset-import'
              ? 'asset-import'
              : classification.kind === 'studio-package'
                ? 'studio-import'
                : classification.kind === 'jsx-module'
                  ? 'jsx-syntax'
                  : 'ui-import',
          message: classification.reason,
          specifier,
          line,
          column,
        })
      }
    }
  }

  // 2. Walk ESTree AST for dynamic imports, JSX, `currentUser` usage, and free browser globals
  const program = parsed.program as unknown as AstNode
  const rootScope = new Set<string>()
  collectBlockDeclarations(program, rootScope, rootScope)
  collectHoistedVarNames(program, rootScope)
  const assignmentTargets = new WeakSet<AstNode>()

  function markAssignmentTarget(target: unknown): void {
    if (!isAstNode(target)) return
    switch (target.type) {
      case 'ObjectPattern':
        assignmentTargets.add(target)
        if (Array.isArray(target.properties)) {
          for (const prop of target.properties) {
            if (!isAstNode(prop)) continue
            markAssignmentTarget(prop.type === 'RestElement' ? prop : prop.value)
          }
        }
        return
      case 'ArrayPattern':
        assignmentTargets.add(target)
        if (Array.isArray(target.elements)) {
          for (const el of target.elements) markAssignmentTarget(el)
        }
        return
      case 'AssignmentPattern':
        assignmentTargets.add(target)
        markAssignmentTarget(target.left)
        return
      case 'RestElement':
        assignmentTargets.add(target)
        markAssignmentTarget(target.argument)
        return
      default:
        return
    }
  }

  function isDeclared(name: string, scopeStack: Set<string>[]): boolean {
    for (let i = scopeStack.length - 1; i >= 0; i--) {
      if (scopeStack[i]?.has(name)) return true
    }
    return false
  }

  function visit(
    node: unknown,
    parent: AstNode | null,
    scopeStack: Set<string>[],
    currentFnScope: Set<string>,
    inBindingPattern: boolean,
  ): void {
    if (!isAstNode(node)) return
    // `import alias = window.document` reads its qualified name at runtime
    const isRuntimeQualifiedName =
      node.type === 'TSQualifiedName' &&
      (parent?.type === 'TSImportEqualsDeclaration' || parent?.type === 'TSQualifiedName')
    if (isTypeScriptTypeNode(node.type) && !isRuntimeQualifiedName) return
    // Ambient declarations (`declare const x`, `declare module 'm'`) emit no runtime code
    if (node.declare === true) return

    if (node.type === 'AssignmentExpression') markAssignmentTarget(node.left)

    if (node.type === 'JSXElement' || node.type === 'JSXFragment') {
      const {line, column} = getLineAndColumn(source, node.start)
      violations.push({
        file,
        kind: 'jsx-syntax',
        message: 'JSX syntax is forbidden inside strict validation modules.',
        line,
        column,
      })
      return
    }

    if (node.type === 'ImportExpression' && isAstNode(node.source)) {
      const importSource = node.source
      if (importSource.type === 'Literal' && typeof importSource.value === 'string') {
        const classification = classifyBannedImport(importSource.value)
        if (classification.banned) {
          const {line, column} = getLineAndColumn(source, node.start)
          violations.push({
            file,
            kind:
              classification.kind === 'asset-import'
                ? 'asset-import'
                : classification.kind === 'studio-package'
                  ? 'studio-import'
                  : classification.kind === 'jsx-module'
                    ? 'jsx-syntax'
                    : 'ui-import',
            message: classification.reason,
            specifier: importSource.value,
            line,
            column,
          })
        }
      }
    }

    // Reject `.currentUser` member access (`context.currentUser` or `context['currentUser']`)
    if (node.type === 'MemberExpression' && isAstNode(node.property)) {
      const prop = node.property
      const isCurrentUserProp =
        (!node.computed && prop.type === 'Identifier' && prop.name === 'currentUser') ||
        (node.computed && prop.type === 'Literal' && prop.value === 'currentUser')
      if (isCurrentUserProp) {
        const {line, column} = getLineAndColumn(source, node.start)
        violations.push({
          file,
          kind: 'current-user',
          message:
            '`currentUser` is unsupported in server-side/strict validation modules (use Sanity ACLs for role-based permissions).',
          line,
          column,
        })
      }
    }

    // Reject destructuring `{ currentUser }` in ObjectPattern
    if (node.type === 'ObjectPattern' && Array.isArray(node.properties)) {
      for (const prop of node.properties) {
        if (!isAstNode(prop) || prop.type !== 'Property' || !isAstNode(prop.key)) continue
        const isCurrentUserKey =
          (!prop.computed && prop.key.type === 'Identifier' && prop.key.name === 'currentUser') ||
          (prop.key.type === 'Literal' && prop.key.value === 'currentUser')
        if (isCurrentUserKey) {
          const {line, column} = getLineAndColumn(source, prop.start)
          violations.push({
            file,
            kind: 'current-user',
            message:
              'Destructuring `currentUser` is unsupported in server-side/strict validation modules (use Sanity ACLs for role-based permissions).',
            line,
            column,
          })
        }
      }
    }

    // Reject free references to browser/DOM globals while respecting local lexical bindings
    if (node.type === 'Identifier' && typeof node.name === 'string') {
      if (BANNED_BROWSER_GLOBALS.has(node.name) && !inBindingPattern) {
        const isNonComputedProperty =
          (parent?.type === 'MemberExpression' && parent.property === node && !parent.computed) ||
          (parent?.type === 'TSQualifiedName' && parent.right === node)
        const isNonShorthandObjectKey =
          parent?.type === 'Property' &&
          parent.key === node &&
          !parent.computed &&
          !parent.shorthand
        const isFunctionOrClassOrVariableId =
          ((parent?.type === 'FunctionDeclaration' ||
            parent?.type === 'FunctionExpression' ||
            parent?.type === 'ClassDeclaration' ||
            parent?.type === 'ClassExpression' ||
            parent?.type === 'VariableDeclarator') &&
            parent.id === node) ||
          ((parent?.type === 'MethodDefinition' ||
            parent?.type === 'PropertyDefinition' ||
            parent?.type === 'AccessorProperty' ||
            parent?.type === 'TSAbstractMethodDefinition' ||
            parent?.type === 'TSAbstractPropertyDefinition' ||
            parent?.type === 'TSAbstractAccessorProperty') &&
            parent.key === node &&
            !parent.computed)
        const isTsDeclarationId =
          (parent?.type === 'TSEnumDeclaration' ||
            parent?.type === 'TSModuleDeclaration' ||
            parent?.type === 'TSImportEqualsDeclaration' ||
            parent?.type === 'TSEnumMember') &&
          parent.id === node
        const isImportBinding =
          parent?.type === 'ImportSpecifier' ||
          parent?.type === 'ImportDefaultSpecifier' ||
          parent?.type === 'ImportNamespaceSpecifier'
        // In `export {window}` one identifier is both `local` and `exported`: it reads the global.
        const isExportSpecifier =
          parent?.type === 'ExportSpecifier' && parent.exported === node && parent.local !== node
        const isLabeledStatement =
          (parent?.type === 'LabeledStatement' ||
            parent?.type === 'BreakStatement' ||
            parent?.type === 'ContinueStatement') &&
          parent.label === node

        if (
          !isNonComputedProperty &&
          !isNonShorthandObjectKey &&
          !isFunctionOrClassOrVariableId &&
          !isTsDeclarationId &&
          !isImportBinding &&
          !isExportSpecifier &&
          !isLabeledStatement &&
          !isDeclared(node.name, scopeStack)
        ) {
          const {line, column} = getLineAndColumn(source, node.start)
          violations.push({
            file,
            kind: 'browser-global',
            message: `Browser/DOM global "${node.name}" is forbidden inside headless validation modules.`,
            line,
            column,
          })
        }
      }
    }

    // Scope management for functions, blocks, loops, and catch clauses
    if (
      node.type === 'FunctionDeclaration' ||
      node.type === 'FunctionExpression' ||
      node.type === 'ArrowFunctionExpression'
    ) {
      // Parameter defaults are evaluated before the body's declarations exist, so they get their own scope
      const paramScope = new Set<string>()
      if (isAstNode(node.id) && typeof node.id.name === 'string') {
        paramScope.add(node.id.name)
      }
      if (Array.isArray(node.params)) {
        for (const param of node.params) {
          collectPatternNames(param, paramScope)
        }
      }
      const bodyScope = new Set<string>()
      if (isAstNode(node.body) && node.body.type === 'BlockStatement') {
        collectBlockDeclarations(node.body, bodyScope, bodyScope)
        collectHoistedVarNames(node.body, bodyScope)
      }
      const paramStack = [...scopeStack, paramScope]
      if (Array.isArray(node.params)) {
        for (const param of node.params) {
          visit(param, node, paramStack, paramScope, true)
        }
      }
      visit(node.body, node, [...paramStack, bodyScope], bodyScope, false)
      return
    }

    // Class static blocks and namespace bodies bind `var` locally, like a function body
    if (node.type === 'StaticBlock' || node.type === 'TSModuleBlock') {
      const bodyScope = new Set<string>()
      collectBlockDeclarations(node, bodyScope, bodyScope)
      collectHoistedVarNames(node.body, bodyScope)
      const nextStack = [...scopeStack, bodyScope]
      if (Array.isArray(node.body)) {
        for (const child of node.body) visit(child, node, nextStack, bodyScope, false)
      }
      return
    }

    if (node.type === 'BlockStatement') {
      const blockScope = new Set<string>()
      collectBlockDeclarations(node, blockScope, currentFnScope)
      const nextStack = [...scopeStack, blockScope]
      if (Array.isArray(node.body)) {
        for (const child of node.body) {
          visit(child, node, nextStack, currentFnScope, false)
        }
      }
      return
    }

    if (node.type === 'SwitchStatement') {
      visit(node.discriminant, node, scopeStack, currentFnScope, false)
      const cases = Array.isArray(node.cases) ? node.cases : []
      const switchScope = new Set<string>()
      for (const switchCase of cases) {
        if (isAstNode(switchCase)) {
          collectBlockDeclarations(
            {type: 'BlockStatement', body: switchCase.consequent},
            switchScope,
            currentFnScope,
          )
        }
      }
      const nextStack = [...scopeStack, switchScope]
      for (const switchCase of cases) visit(switchCase, node, nextStack, currentFnScope, false)
      return
    }

    if (
      node.type === 'ForStatement' ||
      node.type === 'ForInStatement' ||
      node.type === 'ForOfStatement'
    ) {
      const loopScope = new Set<string>()
      const initNode = node.type === 'ForStatement' ? node.init : node.left
      const leftIsDeclaration = isAstNode(initNode) && initNode.type === 'VariableDeclaration'
      if (node.type !== 'ForStatement' && !leftIsDeclaration) markAssignmentTarget(initNode)
      if (isAstNode(initNode) && initNode.type === 'VariableDeclaration') {
        const target = initNode.kind === 'var' ? currentFnScope : loopScope
        if (Array.isArray(initNode.declarations)) {
          for (const decl of initNode.declarations) {
            if (isAstNode(decl)) collectPatternNames(decl.id, target)
          }
        }
      }
      const nextStack = [...scopeStack, loopScope]
      for (const [key, val] of Object.entries(node)) {
        if (key === 'type' || key === 'start' || key === 'end') continue
        const childInPattern = node.type !== 'ForStatement' && key === 'left' && leftIsDeclaration
        if (Array.isArray(val)) {
          for (const item of val) visit(item, node, nextStack, currentFnScope, childInPattern)
        } else {
          visit(val, node, nextStack, currentFnScope, childInPattern)
        }
      }
      return
    }

    if (node.type === 'CatchClause') {
      const catchScope = new Set<string>()
      if (isAstNode(node.param)) {
        collectPatternNames(node.param, catchScope)
      }
      const nextStack = [...scopeStack, catchScope]
      visit(node.param, node, nextStack, currentFnScope, true)
      visit(node.body, node, nextStack, currentFnScope, false)
      return
    }

    // Generic recursion
    let childStack = scopeStack
    if (node.type === 'ClassExpression' && isAstNode(node.id) && typeof node.id.name === 'string') {
      childStack = [...scopeStack, new Set([node.id.name])]
    } else if (node.type === 'TSEnumDeclaration') {
      // Later initializers can reference earlier members by bare name
      childStack = [...scopeStack, collectEnumMemberNames(node)]
    }
    for (const [key, value] of Object.entries(node)) {
      if (key === 'type' || key === 'start' || key === 'end') continue
      // `export * as window from 'mod'` only names the namespace export
      if (node.type === 'ExportAllDeclaration' && key === 'exported') continue
      // `export {window} from 'mod'` re-exports a binding of `mod`, it never reads a global
      if (node.type === 'ExportNamedDeclaration' && node.source && key === 'specifiers') continue
      const nextInPattern =
        !assignmentTargets.has(node) &&
        (inBindingPattern ||
          isPatternNode(node.type) ||
          (node.type === 'VariableDeclarator' && key === 'id'))

      // Do not propagate binding mode into default value expressions (`const {a = window.x} = y`)
      const effectiveInPattern =
        node.type === 'AssignmentPattern' && key === 'right'
          ? false
          : node.type === 'Property' && parent?.type === 'ObjectPattern' && key === 'key'
            ? !node.computed
            : nextInPattern

      if (Array.isArray(value)) {
        for (const item of value) {
          visit(item, node, childStack, currentFnScope, effectiveInPattern)
        }
      } else {
        visit(value, node, childStack, currentFnScope, effectiveInPattern)
      }
    }
  }

  visit(program, null, [rootScope], rootScope, false)

  return violations
}
