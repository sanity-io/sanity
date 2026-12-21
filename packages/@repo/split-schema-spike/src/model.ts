import {type NamedDefinition, type Registry, type RegistryOf} from './infer'

/**
 * Properties that only the Studio form reads. They belong in `sanity.config.ts`, added with
 * `defineForm()`, so that the model can be bundled without React or Studio code.
 */
export const FORM_ONLY_PROPERTIES = [
  'components',
  'component',
  'icon',
  'preview',
  'groups',
  'fieldsets',
  'group',
  'fieldset',
  'initialValue',
  'hidden',
  'readOnly',
  'orderings',
] as const

export type FormOnlyProperty = (typeof FORM_ONLY_PROPERTIES)[number]

const formOnlyProperties = new Set<string>(FORM_ONLY_PROPERTIES)

/** Why a definition in the model was rejected, shown in the type error */
export interface FormOnlyPropertyError<Property extends string> {
  readonly __error: `\`${Property}\` is form-only: declare it with defineForm() in sanity.config.ts`
}

/** Recurses into the keys that hold nested definitions */
type NestedDefinitionKey = 'fields' | 'of' | 'to' | 'marks' | 'annotations' | 'styles' | 'lists'

type PureList<L> = {[I in keyof L]: PureDefinition<L[I]>}

/**
 * Keys that were written. `defineField()` adds an optional `initialValue` typed with `any` to every
 * field, so a written key is told apart by being required, not by its value.
 */
type WrittenKeys<D> = {[K in keyof D]-?: {} extends Pick<D, K> ? never : K}[keyof D]

/**
 * The definition, or an error naming the form-only properties it has, at any depth. A model whose
 * types use one does not compile.
 */
export type PureDefinition<D> = D extends (...args: never[]) => unknown
  ? D
  : D extends object
    ? [Extract<WrittenKeys<D>, FormOnlyProperty>] extends [never]
      ? {
          [K in keyof D]: K extends NestedDefinitionKey
            ? D[K] extends readonly unknown[]
              ? PureList<D[K]>
              : PureDefinition<D[K]>
            : D[K]
        }
      : FormOnlyPropertyError<Extract<WrittenKeys<D>, FormOnlyProperty>>
    : D

/** Brands a model type with the registry it belongs to, so a form can resolve the named types its fields use */
declare const modelRegistry: unique symbol

export type ModelType<D extends NamedDefinition, R extends Registry> = D & {
  readonly [modelRegistry]?: R
}

/** The registry a model type was branded with, or none for a type that isn't from a model */
export type RegistryOfModelType<D> = D extends {readonly [modelRegistry]?: infer R}
  ? NonNullable<R> extends Registry
    ? NonNullable<R>
    : {}
  : {}

export interface ModelDefinition<
  Types extends readonly NamedDefinition[],
  External extends readonly NamedDefinition[],
> {
  /** Identifies the model in validation stamps and errors */
  name: string
  types: Types
  /**
   * Stand-ins for types the Studio gets from a plugin, such as a `color` object. The headless
   * validator compiles them; `toStudioSchema()` leaves them out because the plugin provides them.
   */
  external?: External
}

export interface Model<
  Types extends readonly NamedDefinition[] = readonly NamedDefinition[],
  External extends readonly NamedDefinition[] = readonly NamedDefinition[],
> {
  readonly name: string
  /** The types in declaration order, as `Schema.compile()` takes them */
  readonly types: Types
  readonly external: External
  /** Each type by name, for `defineForm(model.byName.article, …)` */
  readonly byName: {
    readonly [D in Types[number] as D['name']]: ModelType<D, RegistryOf<[...Types, ...External]>>
  }
}

/** Where a form-only property was found in the model */
export class ImpureModelError extends Error {
  override readonly name = 'ImpureModelError'
  constructor(readonly violations: string[]) {
    super(
      `The model has form-only properties. Declare them with defineForm() in sanity.config.ts:\n${violations
        .map((violation) => `  - ${violation}`)
        .join('\n')}`,
    )
  }
}

function collectViolations(value: unknown, path: string, violations: string[]): void {
  if (Array.isArray(value)) {
    value.forEach((item, index) => collectViolations(item, `${path}[${index}]`, violations))
    return
  }
  if (typeof value !== 'object' || value === null) return
  for (const [key, nested] of Object.entries(value)) {
    // `options` hold data, such as `list` and `isUnique`, never definitions
    if (key === 'options' || key === 'validation') continue
    if (formOnlyProperties.has(key)) {
      violations.push(`${path}.${key}`)
      continue
    }
    collectViolations(nested, `${path}.${key}`, violations)
  }
}

/** Throws an {@link ImpureModelError} if any definition, at any depth, has a form-only property */
export function assertPureModel(types: readonly NamedDefinition[]): void {
  const violations: string[] = []
  for (const type of types) collectViolations(type, type.name, violations)
  if (violations.length > 0) throw new ImpureModelError(violations)
}

/**
 * Declares the data model: types, fields and validation, without anything the Studio form needs.
 * Form-only properties are a type error and throw at runtime.
 */
export function defineModel<
  const Types extends readonly NamedDefinition[],
  const External extends readonly NamedDefinition[] = [],
>(
  definition: ModelDefinition<Types, External> & {
    types: PureList<Types>
    external?: PureList<External>
  },
): Model<Types, External> {
  const external = (definition.external ?? []) as unknown as External
  const all = [...definition.types, ...external]
  assertPureModel(all)

  const names = new Set<string>()
  for (const type of all) {
    if (names.has(type.name)) {
      throw new Error(`The model "${definition.name}" declares the type "${type.name}" twice`)
    }
    names.add(type.name)
  }

  return {
    name: definition.name,
    types: definition.types,
    external,
    byName: Object.fromEntries(definition.types.map((type) => [type.name, type])) as Model<
      Types,
      External
    >['byName'],
  }
}

/** Whether a value is a model from {@link defineModel} */
export function isModel(value: unknown): value is Model {
  return (
    typeof value === 'object' &&
    value !== null &&
    'types' in value &&
    Array.isArray(value.types) &&
    'byName' in value
  )
}
