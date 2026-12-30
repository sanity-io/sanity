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
  kind: 'variable' | 'function' | 'class' | 'enum'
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
  | 'enum'

export interface ScopeBinding {
  name: string
  kind: BindingKind
  declNode: Node
  scope: LexicalScope
  mutated: boolean
}

export interface LexicalScope {
  id: number
  /** A `function-body` is only separate from its `function` when the parameters have patterns. */
  kind: 'module' | 'function' | 'function-body' | 'block' | 'catch'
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
  /** `null` for `import.meta`, and when it is hidden which property of `globalThis` is read */
  propertyName: string | null
  node: Node
}

/** A property read by a constant name, as in `helpers.run` and `const {run} = helpers`. */
export interface PropertyRead {
  object: Node
  key: string
  node: Node
}

export interface SubtreeReferences {
  references: IdentifierReference[]
  capturedThis: Node[]
  capturedArguments: Node[]
  capturedSuper: Node[]
  jsxNodes: Node[]
  memberAccesses: MemberAccessInfo[]
  propertyReads: PropertyRead[]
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

/** What `pattern` assigns to: names, and members such as `state.limit` in `[state.limit] = [1]`. */
export function getPatternTargets(
  root: Node,
): Array<Extract<Node, {type: 'Identifier' | 'MemberExpression'}>> {
  const pattern = unwrapExpression(root)
  switch (pattern.type) {
    case 'Identifier':
    case 'MemberExpression':
      return [pattern]
    case 'RestElement':
      return getPatternTargets(pattern.argument)
    case 'AssignmentPattern':
      return getPatternTargets(pattern.left)
    case 'TSParameterProperty':
      return getPatternTargets(pattern.parameter)
    case 'ObjectPattern':
      return pattern.properties.flatMap((prop) =>
        getPatternTargets(prop.type === 'RestElement' ? prop.argument : prop.value),
      )
    case 'ArrayPattern':
      return pattern.elements.flatMap((item) => (item ? getPatternTargets(item) : []))
    default:
      return []
  }
}

export function extractPatternBindingNodes(pattern: Node): Array<{name: string; node: Node}> {
  return getPatternTargets(pattern).flatMap((node) =>
    node.type === 'Identifier' ? [{name: node.name, node}] : [],
  )
}

function getNearestFunctionOrModuleScope(scope: LexicalScope): LexicalScope {
  let curr: LexicalScope | null = scope
  while (curr && (curr.kind === 'block' || curr.kind === 'catch')) {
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

const DECLARATION_KINDS = {
  FunctionDeclaration: 'function',
  ClassDeclaration: 'class',
  TSEnumDeclaration: 'enum',
} as const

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

  // Declarations with the same name add to one enum, which a single slice would not capture. Such a
  // name stays undeclared, so that a callback that uses it is reported.
  const enumParts = program.body.flatMap((stmt) => {
    const decl = stmt.type === 'ExportNamedDeclaration' ? stmt.declaration : stmt
    return (decl?.type === 'TSEnumDeclaration' || decl?.type === 'TSModuleDeclaration') &&
      decl.id.type === 'Identifier'
      ? [decl.id.name]
      : []
  })
  const isSplitEnum = (name: string) => enumParts.filter((part) => part === name).length > 1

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
    } else if (
      (targetDecl.type === 'FunctionDeclaration' ||
        targetDecl.type === 'ClassDeclaration' ||
        (targetDecl.type === 'TSEnumDeclaration' &&
          !targetDecl.declare &&
          !isSplitEnum(targetDecl.id.name))) &&
      targetDecl.id
    ) {
      const {name} = targetDecl.id
      const declInfo: ModuleDeclarationInfo = {
        id: declSeq++,
        kind: DECLARATION_KINDS[targetDecl.type],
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
      } else if (decl.type === 'TSEnumDeclaration' && !decl.declare) {
        addBinding(scope, decl.id.name, 'enum', decl)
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
      // Defaults can contain functions with scopes of their own
      for (const param of node.params) buildScopes(param, fnScope, node)
      if (node.body) {
        if (node.body.type === 'BlockStatement') {
          // Parameter defaults cannot see what the body declares
          const bodyScope = node.params.every((param) => param.type === 'Identifier')
            ? fnScope
            : createScope(
                'function-body',
                node.body,
                fnScope,
                nameHint,
                fnScope.isReactComponentLike,
              )
          predeclareBlockBindings(node.body.body, bodyScope)
          nodeToScope.set(node.body, bodyScope)
          for (const stmt of node.body.body) {
            buildScopes(stmt, bodyScope, node.body)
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
        buildScopes(node.param, catchScope, node)
      }
      predeclareBlockBindings(node.body.body, catchScope)
      nodeToScope.set(node.body, catchScope)
      for (const stmt of node.body.body) {
        buildScopes(stmt, catchScope, node.body)
      }
      return
    }

    if (node.type === 'AssignmentExpression') {
      recordMutationInPattern(node.left, scope)
    } else if (node.type === 'UpdateExpression') {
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

/**
 * Where to import the generated validation chunk from: after the module's own imports, so that
 * modules it imports for their setup run before the chunk reads what they set up.
 */
export function findChunkImportOffset({program}: ModuleScopeAnalysis): number {
  const lastImport = program.body.findLast((stmt) => 'source' in stmt && stmt.source)
  if (lastImport) return lastImport.end
  const firstStmt = program.body[0]
  return firstStmt?.type === 'ExpressionStatement' && firstStmt.directive ? firstStmt.end : 0
}

export function getExportName(node: {type: string; name?: string; value?: unknown}): string {
  return node.type === 'Literal' ? String(node.value) : (node.name ?? '')
}

// `obj['key']` and obj[`key`] read the same property as `obj.key`; other computed keys cannot be
// resolved statically.
export function getStaticStringKey(property: Node): string | null {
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

/** The name of an object literal property, including computed literal keys like `['hidden']`. */
export function getStaticPropertyName(prop: Node): string | null {
  if (prop.type !== 'Property') return null
  if (prop.computed) return getStaticStringKey(unwrapExpression(prop.key))
  if (prop.key.type === 'Identifier') return prop.key.name
  return getStaticStringKey(prop.key)
}

// `(globalThis as any)` and `(globalThis)!` read the same object as `globalThis`.
export function unwrapExpression(node: Node): Node {
  let current = node
  while (
    current.type === 'ParenthesizedExpression' ||
    current.type === 'TSAsExpression' ||
    current.type === 'TSSatisfiesExpression' ||
    current.type === 'TSNonNullExpression' ||
    current.type === 'TSInstantiationExpression' ||
    current.type === 'TSTypeAssertion'
  ) {
    current = current.expression
  }
  return current
}

function getName(node: Node): string | null {
  return node.type === 'Identifier' ? node.name : null
}

export function collectSubtreeReferences(
  root: Node,
  analysis: ModuleScopeAnalysis,
  initialScope?: LexicalScope,
): SubtreeReferences {
  const startScope = initialScope ?? analysis.nodeToScope.get(root) ?? analysis.moduleScope
  const references: IdentifierReference[] = []
  const capturedThis: Node[] = []
  const capturedArguments: Node[] = []
  const capturedSuper: Node[] = []
  const jsxNodes: Node[] = []
  const memberAccesses: MemberAccessInfo[] = []
  const propertyReads: PropertyRead[] = []
  // `globalThis` identifiers whose use names the properties it reads
  const readableGlobalThis = new Set<Node>()

  function recordPropertyReads(
    source: Node,
    reads: Array<{key: string | null; node: Node}>,
    scope: LexicalScope,
  ): void {
    const target = unwrapExpression(source)
    for (const {key, node} of reads) {
      if (key !== null) propertyReads.push({object: target, key, node})
    }
    if (target.type !== 'Identifier') return
    if (target.name === 'globalThis' && resolveBinding(scope, target.name)) return
    for (const read of reads) {
      if (read.key === null) continue
      memberAccesses.push({objectName: target.name, propertyName: read.key, node: read.node})
    }
    if (reads.every((read) => read.key !== null)) {
      readableGlobalThis.add(target)
    }
  }

  // Arrow functions use the `arguments` of the function around them
  function hasOwnArguments(scope: LexicalScope): boolean {
    let current: LexicalScope | null = scope
    while (current) {
      if (current.kind === 'function' && current.node.type !== 'ArrowFunctionExpression') {
        return current.node.start >= root.start && current.node.end <= root.end
      }
      current = current.parent
    }
    return false
  }

  // `const {window} = globalThis` reads `globalThis.window`
  function recordDestructuredReads(pattern: Node, source: Node, scope: LexicalScope): void {
    if (pattern.type !== 'ObjectPattern') return
    recordPropertyReads(
      source,
      pattern.properties.map((prop) => {
        if (prop.type === 'RestElement') return {key: null, node: prop}
        if (!prop.computed && prop.key.type === 'Identifier') {
          return {key: prop.key.name, node: prop}
        }
        return {key: getStaticStringKey(prop.key), node: prop}
      }),
      scope,
    )
  }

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
        recordDestructuredReads(pattern.left, pattern.right, scope)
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

    if (node.type === 'TSEnumDeclaration') {
      if (node.declare) return
      const {members} = node.body
      const memberNames = new Set(members.map(({id}) => getStaticStringKey(id) ?? getName(id)))
      const outerCount = references.length
      for (const member of members) {
        if (member.initializer) visit(member.initializer, nodeScope, innerThisDepth)
      }
      // Members can refer to each other by name: `enum Level {Low = 1, High = Low + 1}`
      const outer = references.splice(outerCount).filter((ref) => !memberNames.has(ref.name))
      references.push(...outer)
      return
    }

    if (node.type === 'Identifier') {
      const resolvedBinding = resolveBinding(nodeScope, node.name)
      references.push({name: node.name, node, resolvedBinding, fromScope: nodeScope})
      if (node.name === 'arguments' && !resolvedBinding && !hasOwnArguments(nodeScope)) {
        capturedArguments.push(node)
      }
      if (node.name === 'globalThis' && !resolvedBinding && !readableGlobalThis.has(node)) {
        memberAccesses.push({objectName: node.name, propertyName: null, node})
      }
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
      const key = node.computed
        ? getStaticStringKey(node.property)
        : node.property.type === 'Identifier'
          ? node.property.name
          : null
      recordPropertyReads(node.object, [{key, node}], nodeScope)
      visit(node.object, nodeScope, innerThisDepth)
      if (node.computed) {
        visit(node.property, nodeScope, innerThisDepth)
      }
      return
    }

    if (node.type === 'AssignmentExpression' || node.type === 'AssignmentPattern') {
      recordDestructuredReads(node.left, node.right, nodeScope)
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
        recordDestructuredReads(node.id, node.init, nodeScope)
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
      // `new.target` belongs to the function it is used in
      if (node.meta.name === 'import') {
        memberAccesses.push({objectName: 'import.meta', propertyName: null, node})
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
    capturedArguments,
    capturedSuper,
    jsxNodes,
    memberAccesses,
    propertyReads,
  }
}
