import {type Node, type Program, parseSync, visitorKeys} from 'oxc-parser'

export interface ImportSpecifierEntry {
  localName: string
  importedName: string
  kind: 'named' | 'default' | 'namespace'
  isTypeOnly: boolean
  node: Node
}

export interface ModuleImportInfo {
  statementNode: Node
  source: string
  isTypeOnly: boolean
  isSideEffectOnly: boolean
  specifiers: ImportSpecifierEntry[]
}

export interface ModuleDeclarationInfo {
  id: number
  kind: 'variable' | 'function' | 'class'
  names: string[]
  isExported: boolean
  exportNames: string[]
  statementNode: Node
  innerNode: Node
  /** Exact span to emit the declaration without leading `export`. */
  sliceStart: number
  sliceEnd: number
  /** For VariableDeclarator slices inside multi-declarator statements, emit with declaration kind (`const`/`let`/`var`). */
  variableKind?: 'const' | 'let' | 'var'
}

export type BindingKind =
  | 'import'
  | 'module-decl'
  | 'param'
  | 'local-const'
  | 'local-let'
  | 'local-var'
  | 'fn-self'
  | 'catch-param'
  | 'class'

export interface ScopeBinding {
  name: string
  kind: BindingKind
  declNode: Node
  scope: LexicalScope
  mutated: boolean
}

export interface LexicalScope {
  id: number
  kind: 'module' | 'function' | 'block' | 'catch'
  node: Node
  parent: LexicalScope | null
  nameHint: string
  isReactComponentLike: boolean
  bindings: Map<string, ScopeBinding>
}

export interface IdentifierReference {
  name: string
  node: Node
  resolvedBinding: ScopeBinding | null
  fromScope: LexicalScope
}

export interface MemberAccessInfo {
  objectName: string
  propertyName: string
  node: Node
}

export interface SubtreeReferences {
  references: IdentifierReference[]
  capturedThis: Node[]
  capturedSuper: Node[]
  jsxNodes: Node[]
  memberAccesses: MemberAccessInfo[]
}

export interface ModuleScopeAnalysis {
  filePath: string
  source: string
  program: Program
  moduleScope: LexicalScope
  nodeToScope: WeakMap<Node, LexicalScope>
  imports: ModuleImportInfo[]
  importByLocalName: Map<string, {importInfo: ModuleImportInfo; specifier: ImportSpecifierEntry}>
  declarations: ModuleDeclarationInfo[]
  declarationByName: Map<string, ModuleDeclarationInfo>
  mutatedNames: Set<string>
}

const TS_SKIP_NODE_TYPES = new Set<string>([
  'TSAbstractAccessorProperty',
  'TSAbstractMethodDefinition',
  'TSAbstractPropertyDefinition',
  'TSClassImplements',
  'TSDeclareFunction',
  'TSEmptyBodyFunctionExpression',
  'TSIndexSignature',
  'TSEnumDeclaration',
  'TSExportAssignment',
  'TSImportEqualsDeclaration',
  'TSInterfaceDeclaration',
  'TSModuleDeclaration',
  'TSTypeAliasDeclaration',
  'TSTypeAnnotation',
  'TSTypeParameterDeclaration',
  'TSTypeParameterInstantiation',
])

export function isAstNode(value: unknown): value is Node {
  return (
    typeof value === 'object' && value !== null && 'type' in value && typeof value.type === 'string'
  )
}

export function inferOxcLang(filePath: string): 'tsx' | 'ts' | 'jsx' | 'js' {
  const cleanPath = filePath.split('?')[0].toLowerCase()
  if (cleanPath.endsWith('.tsx')) return 'tsx'
  if (cleanPath.endsWith('.ts') || cleanPath.endsWith('.mts') || cleanPath.endsWith('.cts')) {
    return 'ts'
  }
  if (cleanPath.endsWith('.jsx')) return 'jsx'
  return 'js'
}

function extractPatternBindingNodes(
  pattern: Node,
  out: Array<{name: string; node: Node}> = [],
): Array<{name: string; node: Node}> {
  switch (pattern.type) {
    case 'Identifier': {
      out.push({name: pattern.name, node: pattern})
      break
    }
    case 'RestElement': {
      extractPatternBindingNodes(pattern.argument, out)
      break
    }
    case 'AssignmentPattern': {
      extractPatternBindingNodes(pattern.left, out)
      break
    }
    case 'ObjectPattern': {
      for (const prop of pattern.properties) {
        if (prop.type === 'RestElement') {
          extractPatternBindingNodes(prop.argument, out)
        } else {
          extractPatternBindingNodes(prop.value, out)
        }
      }
      break
    }
    case 'ArrayPattern': {
      for (const elem of pattern.elements) {
        if (elem) {
          extractPatternBindingNodes(elem, out)
        }
      }
      break
    }
    default:
      break
  }
  return out
}

function getNearestFunctionOrModuleScope(scope: LexicalScope): LexicalScope {
  let curr: LexicalScope | null = scope
  while (curr && curr.kind !== 'function' && curr.kind !== 'module') {
    curr = curr.parent
  }
  return curr ?? scope
}

export function resolveBinding(scope: LexicalScope, name: string): ScopeBinding | null {
  let curr: LexicalScope | null = scope
  while (curr) {
    const binding = curr.bindings.get(name)
    if (binding) {
      return binding
    }
    curr = curr.parent
  }
  return null
}

function inferFunctionNameHint(node: Node, parent: Node | null): string {
  if (
    (node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression') &&
    node.id?.name
  ) {
    return node.id.name
  }
  if (parent?.type === 'VariableDeclarator' && parent.id.type === 'Identifier') {
    return parent.id.name
  }
  if (parent?.type === 'Property' && parent.key.type === 'Identifier' && !parent.computed) {
    return parent.key.name
  }
  return '<anonymous>'
}

function subtreeContainsJsx(root: Node): boolean {
  let found = false
  function visit(node: Node): void {
    if (found) return
    if (node.type === 'JSXElement' || node.type === 'JSXFragment') {
      found = true
      return
    }
    if (node.type === 'TSTypeAnnotation' || node.type === 'TSInterfaceDeclaration') {
      return
    }
    const keys = visitorKeys[node.type]
    if (!keys) return
    for (const key of keys) {
      if (key === 'typeAnnotation' || key === 'returnType' || key === 'typeParameters') {
        continue
      }
      const child: unknown = Reflect.get(node, key)
      if (Array.isArray(child)) {
        for (const item of child) {
          if (isAstNode(item)) visit(item)
        }
      } else if (isAstNode(child)) {
        visit(child)
      }
    }
  }
  visit(root)
  return found
}

export function analyzeModuleScope(filePath: string, source: string): ModuleScopeAnalysis {
  const parsed = parseSync(filePath, source, {lang: inferOxcLang(filePath)})
  const program = parsed.program

  let scopeSeq = 0
  const moduleScope: LexicalScope = {
    id: scopeSeq++,
    kind: 'module',
    node: program,
    parent: null,
    nameHint: 'module',
    isReactComponentLike: false,
    bindings: new Map(),
  }

  const nodeToScope = new WeakMap<Node, LexicalScope>()
  nodeToScope.set(program, moduleScope)

  const imports: ModuleImportInfo[] = []
  const importByLocalName = new Map<
    string,
    {importInfo: ModuleImportInfo; specifier: ImportSpecifierEntry}
  >()
  const declarations: ModuleDeclarationInfo[] = []
  const declarationByName = new Map<string, ModuleDeclarationInfo>()
  let declSeq = 0

  // Pass 1: Collect top-level imports & declarations in source order
  for (const stmt of program.body) {
    if (stmt.type === 'ImportDeclaration') {
      const isTypeOnly = stmt.importKind === 'type'
      const specs: ImportSpecifierEntry[] = []
      for (const spec of stmt.specifiers) {
        if (spec.type === 'ImportSpecifier') {
          const specTypeOnly = isTypeOnly || spec.importKind === 'type'
          const importedName =
            spec.imported.type === 'Identifier' ? spec.imported.name : spec.imported.value
          specs.push({
            localName: spec.local.name,
            importedName,
            kind: 'named',
            isTypeOnly: specTypeOnly,
            node: spec,
          })
        } else if (spec.type === 'ImportDefaultSpecifier') {
          specs.push({
            localName: spec.local.name,
            importedName: 'default',
            kind: 'default',
            isTypeOnly,
            node: spec,
          })
        } else if (spec.type === 'ImportNamespaceSpecifier') {
          specs.push({
            localName: spec.local.name,
            importedName: '*',
            kind: 'namespace',
            isTypeOnly,
            node: spec,
          })
        }
      }
      const info: ModuleImportInfo = {
        statementNode: stmt,
        source: stmt.source.value,
        isTypeOnly,
        isSideEffectOnly: stmt.specifiers.length === 0,
        specifiers: specs,
      }
      imports.push(info)
      for (const spec of specs) {
        if (!spec.isTypeOnly) {
          importByLocalName.set(spec.localName, {importInfo: info, specifier: spec})
          moduleScope.bindings.set(spec.localName, {
            name: spec.localName,
            kind: 'import',
            declNode: spec.node,
            scope: moduleScope,
            mutated: false,
          })
        }
      }
      continue
    }

    let isExported = false
    const exportNames: string[] = []
    let targetDecl: Node | null = null

    if (stmt.type === 'ExportNamedDeclaration') {
      if (stmt.exportKind === 'type') {
        continue
      }
      isExported = true
      if (stmt.declaration) {
        targetDecl = stmt.declaration
      }
    } else if (stmt.type === 'ExportDefaultDeclaration') {
      isExported = true
      if (
        stmt.declaration.type === 'FunctionDeclaration' ||
        stmt.declaration.type === 'ClassDeclaration'
      ) {
        targetDecl = stmt.declaration
      }
      exportNames.push('default')
    } else {
      targetDecl = stmt
    }

    if (!targetDecl) {
      continue
    }

    if (targetDecl.type === 'VariableDeclaration') {
      const varKind =
        targetDecl.kind === 'var' || targetDecl.kind === 'let' ? targetDecl.kind : 'const'
      for (const declarator of targetDecl.declarations) {
        const bound = extractPatternBindingNodes(declarator.id)
        const names = bound.map((b) => b.name)
        if (names.length === 0) continue
        if (isExported) {
          exportNames.push(...names)
        }
        const declInfo: ModuleDeclarationInfo = {
          id: declSeq++,
          kind: 'variable',
          names,
          isExported,
          exportNames: isExported ? [...names] : [],
          statementNode: stmt,
          innerNode: declarator,
          sliceStart: declarator.start,
          sliceEnd: declarator.end,
          variableKind: varKind,
        }
        declarations.push(declInfo)
        for (const item of bound) {
          declarationByName.set(item.name, declInfo)
          moduleScope.bindings.set(item.name, {
            name: item.name,
            kind: 'module-decl',
            declNode: declarator,
            scope: moduleScope,
            mutated: false,
          })
        }
      }
    } else if (targetDecl.type === 'FunctionDeclaration' && targetDecl.id) {
      const name = targetDecl.id.name
      const declInfo: ModuleDeclarationInfo = {
        id: declSeq++,
        kind: 'function',
        names: [name],
        isExported,
        exportNames: isExported ? (exportNames.length > 0 ? exportNames : [name]) : [],
        statementNode: stmt,
        innerNode: targetDecl,
        sliceStart: targetDecl.start,
        sliceEnd: targetDecl.end,
      }
      declarations.push(declInfo)
      declarationByName.set(name, declInfo)
      moduleScope.bindings.set(name, {
        name,
        kind: 'module-decl',
        declNode: targetDecl,
        scope: moduleScope,
        mutated: false,
      })
    } else if (targetDecl.type === 'ClassDeclaration' && targetDecl.id) {
      const name = targetDecl.id.name
      const declInfo: ModuleDeclarationInfo = {
        id: declSeq++,
        kind: 'class',
        names: [name],
        isExported,
        exportNames: isExported ? (exportNames.length > 0 ? exportNames : [name]) : [],
        statementNode: stmt,
        innerNode: targetDecl,
        sliceStart: targetDecl.start,
        sliceEnd: targetDecl.end,
      }
      declarations.push(declInfo)
      declarationByName.set(name, declInfo)
      moduleScope.bindings.set(name, {
        name,
        kind: 'module-decl',
        declNode: targetDecl,
        scope: moduleScope,
        mutated: false,
      })
    }
  }

  // Also capture `export { foo as bar }` re-exports updating isExported
  for (const stmt of program.body) {
    if (stmt.type === 'ExportNamedDeclaration' && !stmt.declaration && !stmt.source) {
      for (const spec of stmt.specifiers) {
        if (spec.exportKind === 'type') continue
        if (spec.local.type === 'Identifier') {
          const decl = declarationByName.get(spec.local.name)
          if (decl) {
            decl.isExported = true
            const exportedName =
              spec.exported.type === 'Identifier' ? spec.exported.name : spec.exported.value
            decl.exportNames.push(exportedName)
          }
        }
      }
    }
  }

  // Pass 2: Build complete lexical scope tree and track variable mutations
  const mutatedNames = new Set<string>()

  function createScope(
    kind: LexicalScope['kind'],
    node: Node,
    parent: LexicalScope,
    nameHint: string,
    isReactComponentLike = false,
  ): LexicalScope {
    const s: LexicalScope = {
      id: scopeSeq++,
      kind,
      node,
      parent,
      nameHint,
      isReactComponentLike,
      bindings: new Map(),
    }
    nodeToScope.set(node, s)
    return s
  }

  function addBinding(
    targetScope: LexicalScope,
    name: string,
    kind: BindingKind,
    declNode: Node,
  ): void {
    if (!targetScope.bindings.has(name)) {
      targetScope.bindings.set(name, {
        name,
        kind,
        declNode,
        scope: targetScope,
        mutated: false,
      })
    }
  }

  function predeclareBlockBindings(stmts: Node[], scope: LexicalScope): void {
    for (const stmt of stmts) {
      let decl: Node | null = stmt
      if (stmt.type === 'ExportNamedDeclaration' && stmt.declaration) {
        decl = stmt.declaration
      }
      if (decl.type === 'VariableDeclaration') {
        const target = decl.kind === 'var' ? getNearestFunctionOrModuleScope(scope) : scope
        const kind: BindingKind =
          decl.kind === 'var' ? 'local-var' : decl.kind === 'let' ? 'local-let' : 'local-const'
        for (const d of decl.declarations) {
          for (const item of extractPatternBindingNodes(d.id)) {
            addBinding(target, item.name, kind, d)
          }
        }
      } else if (decl.type === 'FunctionDeclaration' && decl.id) {
        const target = scope.kind === 'module' ? moduleScope : scope
        addBinding(
          target,
          decl.id.name,
          scope.kind === 'module' ? 'module-decl' : 'local-var',
          decl,
        )
      } else if (decl.type === 'ClassDeclaration' && decl.id) {
        addBinding(scope, decl.id.name, scope.kind === 'module' ? 'module-decl' : 'class', decl)
      }
    }
  }

  function recordMutationInPattern(pattern: Node, scope: LexicalScope): void {
    for (const item of extractPatternBindingNodes(pattern)) {
      mutatedNames.add(item.name)
      const resolved = resolveBinding(scope, item.name)
      if (resolved) {
        resolved.mutated = true
      }
    }
  }

  function buildScopes(node: Node, scope: LexicalScope, parent: Node | null): void {
    nodeToScope.set(node, scope)

    if (
      node.type === 'ArrowFunctionExpression' ||
      node.type === 'FunctionExpression' ||
      node.type === 'FunctionDeclaration'
    ) {
      const nameHint = inferFunctionNameHint(node, parent)
      const isComponentName = /^[A-Z]/.test(nameHint) || /^use[A-Z]/.test(nameHint)
      const hasJsx = node.body ? subtreeContainsJsx(node.body) : false
      const fnScope = createScope('function', node, scope, nameHint, isComponentName && hasJsx)
      if (node.type === 'FunctionExpression' && node.id) {
        addBinding(fnScope, node.id.name, 'fn-self', node)
      }
      for (const param of node.params) {
        for (const item of extractPatternBindingNodes(param)) {
          addBinding(fnScope, item.name, 'param', param)
        }
      }
      if (node.body) {
        if (node.body.type === 'BlockStatement') {
          predeclareBlockBindings(node.body.body, fnScope)
          nodeToScope.set(node.body, fnScope)
          for (const stmt of node.body.body) {
            buildScopes(stmt, fnScope, node.body)
          }
        } else {
          buildScopes(node.body, fnScope, node)
        }
      }
      return
    }

    if (node.type === 'BlockStatement') {
      const blockScope = createScope('block', node, scope, scope.nameHint)
      predeclareBlockBindings(node.body, blockScope)
      for (const stmt of node.body) {
        buildScopes(stmt, blockScope, node)
      }
      return
    }

    if (
      node.type === 'ForStatement' ||
      node.type === 'ForInStatement' ||
      node.type === 'ForOfStatement'
    ) {
      const loopScope = createScope('block', node, scope, scope.nameHint)
      const initNode = node.type === 'ForStatement' ? node.init : node.left
      if (initNode && initNode.type === 'VariableDeclaration') {
        const target = initNode.kind === 'var' ? getNearestFunctionOrModuleScope(scope) : loopScope
        const kind: BindingKind =
          initNode.kind === 'var'
            ? 'local-var'
            : initNode.kind === 'let'
              ? 'local-let'
              : 'local-const'
        for (const d of initNode.declarations) {
          for (const item of extractPatternBindingNodes(d.id)) {
            addBinding(target, item.name, kind, d)
          }
        }
      }
      // `for (limit of values)` assigns to an existing binding on every iteration
      if (node.type !== 'ForStatement' && node.left.type !== 'VariableDeclaration') {
        recordMutationInPattern(node.left, loopScope)
      }
      const keys = visitorKeys[node.type] ?? []
      for (const key of keys) {
        const child: unknown = Reflect.get(node, key)
        if (Array.isArray(child)) {
          for (const item of child) {
            if (isAstNode(item)) buildScopes(item, loopScope, node)
          }
        } else if (isAstNode(child)) {
          buildScopes(child, loopScope, node)
        }
      }
      return
    }

    if (node.type === 'SwitchStatement') {
      buildScopes(node.discriminant, scope, node)
      const switchScope = createScope('block', node, scope, scope.nameHint)
      predeclareBlockBindings(
        node.cases.flatMap((switchCase) => switchCase.consequent),
        switchScope,
      )
      for (const switchCase of node.cases) {
        nodeToScope.set(switchCase, switchScope)
        if (switchCase.test) buildScopes(switchCase.test, switchScope, switchCase)
        for (const stmt of switchCase.consequent) {
          buildScopes(stmt, switchScope, switchCase)
        }
      }
      return
    }

    if (node.type === 'CatchClause') {
      const catchScope = createScope('catch', node, scope, scope.nameHint)
      if (node.param) {
        for (const item of extractPatternBindingNodes(node.param)) {
          addBinding(catchScope, item.name, 'catch-param', node.param)
        }
      }
      predeclareBlockBindings(node.body.body, catchScope)
      nodeToScope.set(node.body, catchScope)
      for (const stmt of node.body.body) {
        buildScopes(stmt, catchScope, node.body)
      }
      return
    }

    if (node.type === 'AssignmentExpression') {
      if (
        node.left.type === 'Identifier' ||
        node.left.type === 'ObjectPattern' ||
        node.left.type === 'ArrayPattern'
      ) {
        recordMutationInPattern(node.left, scope)
      }
    } else if (node.type === 'UpdateExpression' && node.argument.type === 'Identifier') {
      recordMutationInPattern(node.argument, scope)
    }

    const keys = visitorKeys[node.type]
    if (!keys) return
    for (const key of keys) {
      if (key === 'typeAnnotation' || key === 'returnType' || key === 'typeParameters') {
        continue
      }
      const child: unknown = Reflect.get(node, key)
      if (Array.isArray(child)) {
        for (const item of child) {
          if (isAstNode(item)) buildScopes(item, scope, node)
        }
      } else if (isAstNode(child)) {
        buildScopes(child, scope, node)
      }
    }
  }

  for (const stmt of program.body) {
    buildScopes(stmt, moduleScope, program)
  }

  return {
    filePath,
    source,
    program,
    moduleScope,
    nodeToScope,
    imports,
    importByLocalName,
    declarations,
    declarationByName,
    mutatedNames,
  }
}

// `obj['key']` and obj[`key`] read the same property as `obj.key`; other computed keys cannot be
// resolved statically.
function getStaticStringKey(property: Node): string | null {
  if (property.type === 'Literal' && typeof property.value === 'string') {
    return property.value
  }
  if (
    property.type === 'TemplateLiteral' &&
    property.expressions.length === 0 &&
    property.quasis.length === 1
  ) {
    return property.quasis[0].value.cooked ?? null
  }
  return null
}

export function collectSubtreeReferences(
  root: Node,
  analysis: ModuleScopeAnalysis,
  initialScope?: LexicalScope,
): SubtreeReferences {
  const startScope = initialScope ?? analysis.nodeToScope.get(root) ?? analysis.moduleScope
  const references: IdentifierReference[] = []
  const capturedThis: Node[] = []
  const capturedSuper: Node[] = []
  const jsxNodes: Node[] = []
  const memberAccesses: MemberAccessInfo[] = []

  // Track depth inside non-arrow functions or classes declared INSIDE root
  // so `this`/`super` bound by inner methods are not flagged as outer captures.
  function visitPatternDefaultsAndComputedKeys(pattern: Node, scope: LexicalScope): void {
    switch (pattern.type) {
      case 'Identifier':
        return
      case 'RestElement':
        visitPatternDefaultsAndComputedKeys(pattern.argument, scope)
        return
      case 'AssignmentPattern':
        visitPatternDefaultsAndComputedKeys(pattern.left, scope)
        visit(pattern.right, scope, 0)
        return
      case 'ObjectPattern':
        for (const prop of pattern.properties) {
          if (prop.type === 'RestElement') {
            visitPatternDefaultsAndComputedKeys(prop.argument, scope)
          } else {
            if (prop.computed) {
              visit(prop.key, scope, 0)
            }
            visitPatternDefaultsAndComputedKeys(prop.value, scope)
          }
        }
        return
      case 'ArrayPattern':
        for (const elem of pattern.elements) {
          if (elem) {
            visitPatternDefaultsAndComputedKeys(elem, scope)
          }
        }
        return
      default:
        return
    }
  }

  function visit(node: Node, currentScope: LexicalScope, innerThisDepth: number): void {
    if (TS_SKIP_NODE_TYPES.has(node.type)) {
      return
    }

    if (
      node.type === 'TSAsExpression' ||
      node.type === 'TSSatisfiesExpression' ||
      node.type === 'TSNonNullExpression' ||
      node.type === 'TSInstantiationExpression' ||
      node.type === 'TSTypeAssertion'
    ) {
      visit(node.expression, currentScope, innerThisDepth)
      return
    }

    const nodeScope = analysis.nodeToScope.get(node) ?? currentScope

    if (node.type === 'Identifier') {
      references.push({
        name: node.name,
        node,
        resolvedBinding: resolveBinding(nodeScope, node.name),
        fromScope: nodeScope,
      })
      return
    }

    if (node.type === 'ThisExpression') {
      if (innerThisDepth === 0) {
        capturedThis.push(node)
      }
      return
    }

    if (node.type === 'Super') {
      if (innerThisDepth === 0) {
        capturedSuper.push(node)
      }
      return
    }

    if (node.type === 'JSXElement' || node.type === 'JSXFragment') {
      jsxNodes.push(node)
      if (node.type === 'JSXElement') {
        const opening = node.openingElement
        if (opening.name.type === 'JSXIdentifier' && /^[A-Z]/.test(opening.name.name)) {
          references.push({
            name: opening.name.name,
            node: opening.name,
            resolvedBinding: resolveBinding(nodeScope, opening.name.name),
            fromScope: nodeScope,
          })
        } else if (opening.name.type === 'JSXMemberExpression') {
          let obj: Node = opening.name.object
          while (obj.type === 'JSXMemberExpression') {
            obj = obj.object
          }
          if (obj.type === 'JSXIdentifier') {
            references.push({
              name: obj.name,
              node: obj,
              resolvedBinding: resolveBinding(nodeScope, obj.name),
              fromScope: nodeScope,
            })
          }
        }
        for (const attr of opening.attributes) {
          if (attr.type === 'JSXAttribute' && attr.value) {
            visit(attr.value, nodeScope, innerThisDepth)
          } else if (attr.type === 'JSXSpreadAttribute') {
            visit(attr.argument, nodeScope, innerThisDepth)
          }
        }
        for (const child of node.children) {
          visit(child, nodeScope, innerThisDepth)
        }
      } else {
        for (const child of node.children) {
          visit(child, nodeScope, innerThisDepth)
        }
      }
      return
    }

    if (node.type === 'MemberExpression') {
      visit(node.object, nodeScope, innerThisDepth)
      if (node.computed) {
        visit(node.property, nodeScope, innerThisDepth)
        const literalKey = getStaticStringKey(node.property)
        if (node.object.type === 'Identifier' && literalKey !== null) {
          memberAccesses.push({
            objectName: node.object.name,
            propertyName: literalKey,
            node,
          })
        }
      } else if (node.object.type === 'Identifier' && node.property.type === 'Identifier') {
        memberAccesses.push({
          objectName: node.object.name,
          propertyName: node.property.name,
          node,
        })
      }
      return
    }

    if (node.type === 'Property') {
      if (node.computed) {
        visit(node.key, nodeScope, innerThisDepth)
      }
      visit(node.value, nodeScope, innerThisDepth)
      return
    }

    if (node.type === 'MethodDefinition' || node.type === 'PropertyDefinition') {
      if (node.computed) {
        visit(node.key, nodeScope, innerThisDepth)
      }
      if (node.value) {
        visit(node.value, nodeScope, innerThisDepth)
      }
      return
    }

    if (node.type === 'VariableDeclarator') {
      visitPatternDefaultsAndComputedKeys(node.id, nodeScope)
      if (node.init) {
        visit(node.init, nodeScope, innerThisDepth)
      }
      return
    }

    if (
      node.type === 'ArrowFunctionExpression' ||
      node.type === 'FunctionExpression' ||
      node.type === 'FunctionDeclaration'
    ) {
      const nextDepth =
        node.type === 'ArrowFunctionExpression' || node === root
          ? innerThisDepth
          : innerThisDepth + 1
      for (const param of node.params) {
        visitPatternDefaultsAndComputedKeys(param, nodeScope)
      }
      if (node.body) {
        visit(node.body, nodeScope, nextDepth)
      }
      return
    }

    if (node.type === 'ClassDeclaration' || node.type === 'ClassExpression') {
      if (node.superClass) {
        visit(node.superClass, nodeScope, innerThisDepth)
      }
      visit(node.body, nodeScope, innerThisDepth + 1)
      return
    }

    if (node.type === 'CatchClause') {
      if (node.param) {
        visitPatternDefaultsAndComputedKeys(node.param, nodeScope)
      }
      visit(node.body, nodeScope, innerThisDepth)
      return
    }

    if (
      node.type === 'LabeledStatement' ||
      node.type === 'BreakStatement' ||
      node.type === 'ContinueStatement'
    ) {
      if (node.type === 'LabeledStatement') {
        visit(node.body, nodeScope, innerThisDepth)
      }
      return
    }

    if (node.type === 'MetaProperty') {
      return
    }

    const keys = visitorKeys[node.type]
    if (!keys) return
    for (const key of keys) {
      if (
        key === 'typeAnnotation' ||
        key === 'returnType' ||
        key === 'typeParameters' ||
        key === 'typeArguments' ||
        key === 'superTypeArguments' ||
        key === 'implements'
      ) {
        continue
      }
      const child: unknown = Reflect.get(node, key)
      if (Array.isArray(child)) {
        for (const item of child) {
          if (isAstNode(item)) {
            visit(item, nodeScope, innerThisDepth)
          }
        }
      } else if (isAstNode(child)) {
        visit(child, nodeScope, innerThisDepth)
      }
    }
  }

  visit(root, startScope, 0)

  return {
    references,
    capturedThis,
    capturedSuper,
    jsxNodes,
    memberAccesses,
  }
}
