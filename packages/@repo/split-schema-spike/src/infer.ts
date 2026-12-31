import {
  type ImageCrop,
  type ImageHotspot,
  type PortableTextBlock,
  type Reference,
} from '@sanity/types'

/**
 * The structural shape of a definition made with `defineType`, `defineField` or
 * `defineArrayMember`. Only the keys the inference below reads are listed.
 */
export interface AnyDefinition {
  readonly type: string
  readonly name?: string
  readonly fields?: readonly AnyDefinition[]
  readonly of?: readonly AnyDefinition[]
  readonly options?: unknown
}

/** A named definition, as every type in a model is */
export interface NamedDefinition extends AnyDefinition {
  readonly name: string
}

/** Model type names to their definitions, used to resolve fields of a named type */
export type Registry = {readonly [name: string]: AnyDefinition}

/** Recursion budget for self-referencing types, such as a `section` that contains sections */
type Budget = [never, 0, 1, 2, 3, 4, 5, 6, 7]

type StringLike = 'string' | 'text' | 'url' | 'email' | 'date' | 'datetime'

type ListValue<Item> = Item extends {readonly value: infer V} ? V : Item

/** `options.list` narrows a string or number to the listed values */
type Listed<D, Fallback> = D extends {readonly options: {readonly list: readonly (infer Item)[]}}
  ? ListValue<Item>
  : Fallback

/** The names of the fields of an object-like definition */
export type FieldName<D> = D extends {readonly fields: readonly (infer F)[]}
  ? F extends {readonly name: infer N extends string}
    ? N
    : never
  : never

/**
 * The same names, read by indexed access. Key a mapped type over a generic definition with this:
 * TypeScript loses the contextual type of callbacks in a mapped type keyed by a conditional type.
 */
export type DefinitionFieldName<D extends AnyDefinition> = Extract<
  NonNullable<D['fields']>[number]['name'],
  string
>

/** The definition of one field, by name */
export type FieldByName<D, N extends string> = D extends {readonly fields: readonly (infer F)[]}
  ? F extends {readonly name: infer Name}
    ? // A field made in `.map()` has a union of names
      N extends Name
      ? F
      : never
    : never
  : never

/**
 * The value an object-like definition holds. Every field is optional: a document being edited, or
 * an initial value, has only some of them.
 */
export type ObjectValue<D, R extends Registry, B extends number = 7> = {
  -readonly [N in FieldName<D>]?: InferValue<FieldByName<D, N>, R, B>
}

/** How an array member is told apart: by its `name`, or by its `type` when it has none */
export type MemberKey<M> = M extends {readonly name: infer N extends string}
  ? N
  : M extends {readonly type: infer T extends string}
    ? T
    : never

type ArrayItemValue<M, R extends Registry, B extends number> = M extends {readonly type: 'block'}
  ? PortableTextBlock & {_key: string}
  : InferValue<M, R, B> extends infer V
    ? V extends string | number | boolean
      ? V
      : V & {_key: string; _type: MemberKey<M>}
    : never

type AssetValue<D, R extends Registry, B extends number> = {
  asset?: Reference
  crop?: ImageCrop
  hotspot?: ImageHotspot
} & ObjectValue<D, R, B>

/**
 * The value a definition holds. A named type resolves through the registry; a type the registry
 * doesn't have, such as one a plugin provides, is `unknown`.
 */
export type InferValue<D, R extends Registry = {}, B extends number = 7> = [B] extends [never]
  ? unknown
  : D extends {readonly type: infer T extends string}
    ? T extends StringLike
      ? Listed<D, string>
      : T extends 'number'
        ? Listed<D, number>
        : T extends 'boolean'
          ? boolean
          : T extends 'slug'
            ? {_type?: 'slug'; current?: string}
            : T extends 'reference' | 'crossDatasetReference' | 'globalDocumentReference'
              ? Reference
              : T extends 'geopoint'
                ? {_type?: 'geopoint'; lat?: number; lng?: number; alt?: number}
                : T extends 'image' | 'file'
                  ? AssetValue<D, R, Budget[B]>
                  : T extends 'block'
                    ? PortableTextBlock
                    : T extends 'array'
                      ? D extends {readonly of: readonly (infer M)[]}
                        ? ArrayItemValue<M, R, Budget[B]>[]
                        : unknown[]
                      : T extends 'object' | 'document'
                        ? ObjectValue<D, R, Budget[B]>
                        : T extends keyof R
                          ? InferValue<R[T], R, Budget[B]> extends infer V
                            ? V extends object
                              ? V & {_type?: T}
                              : V
                            : never
                          : unknown
    : unknown

/** The keys the Studio adds to an array item or a reference when an initial value leaves them out */
type FilledInKey<V> = '_key' | (V extends {_type: 'object'} | Reference ? '_type' : never)

type InitialItem<V> = V extends object
  ? {[K in keyof V as K extends FilledInKey<V> ? never : K]: InitialValueOf<V[K]>} & {
      [K in FilledInKey<V>]?: K extends keyof V ? V[K] : string
    }
  : V

/**
 * A value as an initial value is written. The Studio generates the `_key` of array items and adds
 * the `_type` of references, so neither is required. A named array member keeps its `_type`: it is
 * how the Studio finds the member an item belongs to.
 */
export type InitialValueOf<V> = V extends readonly (infer Item)[]
  ? InitialItem<Item>[]
  : V extends Reference
    ? InitialItem<V>
    : V extends object
      ? {[K in keyof V]: InitialValueOf<V[K]>}
      : V

/**
 * The definition a named type stands for, such as the `string` definition behind a field of type
 * `headline`. Built-in types, and types the registry doesn't have, resolve to themselves.
 */
export type ResolvedDefinition<D, R extends Registry, B extends number = 7> = [B] extends [never]
  ? D
  : D extends {readonly type: infer T extends string}
    ? T extends keyof R
      ? ResolvedDefinition<R[T], R, Budget[B]>
      : D
    : D

/** The registry of a list of named definitions */
export type RegistryOf<Types extends readonly NamedDefinition[]> = {
  [D in Types[number] as D['name']]: D
}
