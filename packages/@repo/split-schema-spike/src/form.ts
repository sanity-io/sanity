import {
  type ArrayOptions,
  type BlockOptions,
  type BlockDecoratorDefinition,
  type BlockListDefinition,
  type BlockStyleDefinition,
  type BooleanOptions,
  type CurrentUser,
  type DatetimeOptions,
  type DateOptions,
  type DocumentOptions,
  type EmailOptions,
  type FieldGroupDefinition,
  type FieldsetDefinition,
  type FileOptions,
  type GeopointOptions,
  type ImageOptions,
  type InitialValueResolverContext,
  type NumberOptions,
  type ObjectOptions,
  type Path,
  type PreviewConfig,
  type ReferenceOptions,
  type SanityDocument,
  type SchemaTypeDefinition,
  type SlugOptions,
  type SortOrdering,
  type StringOptions,
  type TextOptions,
  type UrlOptions,
} from '@sanity/types'
import {type ComponentType, type ReactNode} from 'react'
import {
  type ArrayOfObjectsInputProps,
  type ArrayOfPrimitivesInputProps,
  type BooleanInputProps,
  type NumberInputProps,
  type ObjectInputProps,
  type StringInputProps,
} from 'sanity'

import {
  type AnyDefinition,
  type DefinitionFieldName,
  type FieldByName,
  type FieldName,
  type InferValue,
  type InitialValueOf,
  type MemberKey,
  type NamedDefinition,
  type ObjectValue,
  type Registry,
  type ResolvedDefinition,
} from './infer'
import {FORM_ONLY_PROPERTIES, type Model, type RegistryOfModelType} from './model'

/**
 * Option keys the validator reads. They describe the data, so they stay in the model: an `options.list`
 * declared only in the form would make the Studio and the headless validator disagree.
 */
export const MODEL_OWNED_OPTIONS = [
  'list',
  'isUnique',
  'accept',
  'dateFormat',
  'timeFormat',
  'disableArrayWarning',
] as const

type ModelOwnedOption = (typeof MODEL_OWNED_OPTIONS)[number]

/**
 * The properties a form copies onto a definition. The model owns every other one, such as a
 * reference's `weak`, which the validator reads.
 */
const PRESENTATION_PROPERTIES = new Set<string>([
  ...FORM_ONLY_PROPERTIES,
  'title',
  'description',
  'placeholder',
  'rows',
])

/** What a `hidden` or `readOnly` callback is called with, typed by the model */
export interface FormConditionContext<Value, Parent, Document> {
  document: (SanityDocument & Document) | undefined
  /** The enclosing object, as far as it is filled in */
  parent: Parent | undefined
  value: Value | undefined
  currentUser: Omit<CurrentUser, 'role'> | null
  path: Path
}

export type FormCondition<Value, Parent, Document> =
  | boolean
  | ((context: FormConditionContext<Value, Parent, Document>) => boolean)

export type FormInitialValue<Value> =
  | InitialValueOf<Value>
  | ((
      params: unknown,
      context: InitialValueResolverContext,
    ) => InitialValueOf<Value> | Promise<InitialValueOf<Value>>)

type OptionsFor<T> = T extends 'string'
  ? StringOptions
  : T extends 'text'
    ? TextOptions
    : T extends 'number'
      ? NumberOptions
      : T extends 'boolean'
        ? BooleanOptions
        : T extends 'slug'
          ? SlugOptions
          : T extends 'reference'
            ? ReferenceOptions
            : T extends 'image'
              ? ImageOptions
              : T extends 'file'
                ? FileOptions
                : T extends 'date'
                  ? DateOptions
                  : T extends 'datetime'
                    ? DatetimeOptions
                    : T extends 'array'
                      ? ArrayOptions
                      : T extends 'url'
                        ? UrlOptions
                        : T extends 'email'
                          ? EmailOptions
                          : T extends 'geopoint'
                            ? GeopointOptions
                            : T extends 'block'
                              ? BlockOptions
                              : T extends 'document'
                                ? DocumentOptions
                                : ObjectOptions

/** Presentation options: the type's options without those the validator reads */
export type FormOptions<T> = Omit<OptionsFor<T>, ModelOwnedOption>

type HasObjectMembers<D, R extends Registry> = D extends {readonly of: readonly (infer M)[]}
  ? ResolvedDefinition<M, R> extends {
      readonly type:
        | 'string'
        | 'number'
        | 'boolean'
        | 'text'
        | 'url'
        | 'email'
        | 'date'
        | 'datetime'
    }
    ? never
    : true
  : never

/** The props the Studio passes to an input component for a definition */
export type InputPropsFor<D, R extends Registry> = D extends {readonly type: infer T}
  ? T extends 'string' | 'text' | 'url' | 'email' | 'date' | 'datetime'
    ? StringInputProps
    : T extends 'number'
      ? NumberInputProps
      : T extends 'boolean'
        ? BooleanInputProps
        : T extends 'array'
          ? [HasObjectMembers<D, R>] extends [never]
            ? ArrayOfPrimitivesInputProps
            : ArrayOfObjectsInputProps
          : ObjectInputProps
  : never

/** Any component: a component's own props are only checked for `input`, which the type decides */
type AnyComponent = ComponentType<never>

export interface FormComponents<InputProps> {
  input?: ComponentType<InputProps>
  field?: AnyComponent
  item?: AnyComponent
  preview?: AnyComponent
  diff?: AnyComponent
}

export type FormGroup<Name extends string> = Omit<FieldGroupDefinition, 'name'> & {name: Name}

/** A fieldset, which can be placed in one of the type's groups */
export type FormFieldset<Name extends string, G extends string = never> = Omit<
  FieldsetDefinition,
  'name' | 'group'
> & {name: Name} & Groups<G>

/** A field path to preview: a field, or a path into one, such as `author.name` */
export type PreviewPath<D> = FieldName<D> | `${FieldName<D>}.${string}`

export interface FormPreview<D> {
  select?: {[key: string]: PreviewPath<D>}
  prepare?: PreviewConfig['prepare']
}

type Groups<G extends string> = [G] extends [never] ? {group?: never} : {group?: G | readonly G[]}

type Fieldsets<FS extends string> = [FS] extends [never] ? {fieldset?: never} : {fieldset?: FS}

/** The built-in type a definition is, after resolving named types through the model */
type KindOf<D, R extends Registry> =
  ResolvedDefinition<D, R> extends {readonly type: infer T extends string} ? T : never

type PlaceholderForm<Kind> = Kind extends 'text'
  ? {placeholder?: string; rows?: number}
  : Kind extends 'string' | 'url' | 'email' | 'number' | 'date' | 'datetime'
    ? {placeholder?: string}
    : unknown

/** Options every field and array member takes */
type CommonForm<D, R extends Registry, Parent, Document> = {
  title?: string
  description?: string
  hidden?: FormCondition<InferValue<D, R>, Parent, Document>
  readOnly?: FormCondition<InferValue<D, R>, Parent, Document>
  initialValue?: FormInitialValue<InferValue<D, R>>
  components?: FormComponents<InputPropsFor<ResolvedDefinition<D, R>, R>>
  options?: FormOptions<KindOf<D, R>>
} & PlaceholderForm<KindOf<D, R>>

/** Forms for an object's own fields, groups and fieldsets */
type ObjectForm<D extends AnyDefinition, R extends Registry, Document> = {
  groups?: readonly FormGroup<string>[]
  fieldsets?: readonly FormFieldset<string, string>[]
  preview?: FormPreview<D>
  // `InferValue`, because the parent of an image or file field also has the asset
  fields?: FieldForms<D, R, InferValue<D, R>, Document, string, string>
}

type MemberForms<M, R extends Registry, Document> = {
  [K in MemberKey<M>]?: MemberForm<Extract<M, {readonly name: K} | {readonly type: K}>, R, Document>
}

/** Presentation for a style, list or decorator the model declares, by its `value` */
type BlockValueForms<Item, Definition> = [Item] extends [never]
  ? never
  : {
      [V in Item extends {readonly value: infer Value extends string} ? Value : never]?: Partial<
        Omit<Definition, 'value'>
      >
    }

type DeclaredItems<D, Key extends 'styles' | 'lists'> = D extends {
  readonly [K in Key]: readonly (infer Item)[]
}
  ? Item
  : never

type DeclaredDecorators<D> = D extends {
  readonly marks: {readonly decorators: readonly (infer Item)[]}
}
  ? Item
  : never

/**
 * The form for a Portable Text block. Icons for styles, lists and decorators are layered onto the
 * ones the model declares: the model decides which values are allowed.
 */
type BlockForm<D, R extends Registry, Document> = Omit<
  CommonForm<D, R, unknown[], Document>,
  'components' | 'options'
> & {
  styles?: BlockValueForms<DeclaredItems<D, 'styles'>, BlockStyleDefinition>
  lists?: BlockValueForms<DeclaredItems<D, 'lists'>, BlockListDefinition>
  components?: {
    block?: AnyComponent
    inlineBlock?: AnyComponent
    annotation?: AnyComponent
    item?: AnyComponent
    input?: AnyComponent
  }
  options?: FormOptions<'block'>
  of?: D extends {readonly of: readonly (infer M)[]} ? MemberForms<M, R, Document> : never
  marks?: {
    decorators?: BlockValueForms<DeclaredDecorators<D>, BlockDecoratorDefinition>
    annotations?: D extends {readonly marks: {readonly annotations: readonly (infer A)[]}}
      ? MemberForms<A, R, Document>
      : never
  }
}

/** The form for an array member, by its `name` or `type` */
export type MemberForm<M, R extends Registry, Document> = M extends {readonly type: 'block'}
  ? BlockForm<M, R, Document>
  : CommonForm<M, R, unknown[], Document> & {icon?: ComponentType | ReactNode} & NestedForm<
        M,
        R,
        Document
      >

/** The parts of a form that follow from a field's type: its fields, or its array members */
type NestedForm<D, R extends Registry, Document> = D extends {
  readonly type: 'object' | 'image' | 'file'
  readonly fields: readonly AnyDefinition[]
}
  ? ObjectForm<D, R, Document>
  : D extends {readonly type: 'array'; readonly of: readonly (infer M)[]}
    ? {of?: MemberForms<M, R, Document>}
    : unknown

/** The form for one field */
export type FieldForm<
  D,
  R extends Registry,
  Parent,
  Document,
  G extends string,
  FS extends string,
> = CommonForm<D, R, Parent, Document> & Groups<G> & Fieldsets<FS> & NestedForm<D, R, Document>

/** Forms by field name. A field without one is shown with its defaults. */
export type FieldForms<
  D extends AnyDefinition,
  R extends Registry,
  Parent,
  Document,
  G extends string,
  FS extends string,
> = {
  [N in DefinitionFieldName<D>]?: FieldForm<FieldByName<D, N>, R, Parent, Document, G, FS>
}

/** The value of a model type: a named string type holds a string, not an object */
type TypeValue<D, R extends Registry> = D extends {readonly type: 'document' | 'object'}
  ? ObjectValue<D, R>
  : InferValue<D, R>

/** What conditions get as `document`: the document itself only when the type is one */
type TypeDocument<D, R extends Registry> = D extends {readonly type: 'document'}
  ? ObjectValue<D, R>
  : unknown

/**
 * What the form for a named array or Portable Text block adds to its members. It is only on the named
 * type: the schema compiler does not let a field of that type override `of`.
 */
type TypeMembersForm<D, R extends Registry> = D extends {
  readonly type: 'array'
  readonly of: readonly (infer M)[]
}
  ? {of?: MemberForms<M, R, unknown>}
  : D extends {readonly type: 'block'}
    ? Pick<BlockForm<D, R, unknown>, 'components' | 'of' | 'styles' | 'lists' | 'marks'>
    : unknown

/**
 * The form for a model type. Field names, initial values, conditions, input components, groups and
 * fieldsets are checked against the model.
 */
export type TypeForm<
  D extends AnyDefinition,
  R extends Registry,
  G extends string,
  FS extends string,
> = {
  title?: string
  description?: string
  icon?: ComponentType | ReactNode
  groups?: readonly FormGroup<G>[]
  fieldsets?: readonly FormFieldset<FS, NoInfer<G>>[]
  preview?: FormPreview<D>
  orderings?: SortOrdering[]
  initialValue?: FormInitialValue<TypeValue<D, R>>
  readOnly?: FormCondition<TypeValue<D, R>, unknown, TypeDocument<D, R>>
  hidden?: FormCondition<TypeValue<D, R>, unknown, TypeDocument<D, R>>
  components?: FormComponents<InputPropsFor<ResolvedDefinition<D, R>, R>>
  options?: FormOptions<KindOf<D, R>>
  fields?: FieldForms<D, R, TypeValue<D, R>, TypeDocument<D, R>, NoInfer<G>, NoInfer<FS>>
} & PlaceholderForm<KindOf<D, R>> &
  TypeMembersForm<D, R>

declare const formLayer: unique symbol

/** A form bound to the model type it is for */
export interface FormLayer<Name extends string = string> {
  readonly [formLayer]?: true
  readonly kind: 'form'
  readonly typeName: Name
  readonly form: {readonly [key: string]: unknown}
}

/**
 * Declares how a model type is presented in the Studio. It is checked against the type: a field the
 * model doesn't have, an initial value of the wrong type, an input component for another kind of
 * value, a group that isn't declared, or an option the validator reads are type errors.
 */
export function defineForm<
  D extends NamedDefinition,
  const G extends string = never,
  const FS extends string = never,
>(
  type: D,
  form: TypeForm<NoInfer<D>, RegistryOfModelType<NoInfer<D>>, G, FS>,
): FormLayer<D['name']> {
  return {kind: 'form', typeName: type.name, form: form as FormLayer['form']}
}

type Mutable = {[key: string]: unknown}

function isRecord(value: unknown): value is Mutable {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function memberKey(member: AnyDefinition): string {
  return member.name ?? member.type
}

function applyMembers(
  members: readonly AnyDefinition[] | undefined,
  forms: unknown,
  at: string,
): AnyDefinition[] | undefined {
  if (!isRecord(forms)) return members ? [...members] : undefined
  const keys = new Set((members ?? []).map(memberKey))
  const unknown = Object.keys(forms).filter((key) => !keys.has(key))
  if (unknown.length > 0) {
    throw new Error(`The form for ${at} has members the model does not: ${unknown.join(', ')}`)
  }
  return (members ?? []).map((member) => {
    const memberForm = forms[memberKey(member)]
    return isRecord(memberForm)
      ? applyForm(member, memberForm, `${at}[${memberKey(member)}]`)
      : member
  })
}

/** Layers icons and titles onto the styles, lists or decorators the model declares */
function applyValueForms(items: unknown, forms: unknown, at: string): Mutable[] {
  if (!isRecord(forms) || !Array.isArray(items)) {
    throw new Error(`The form for ${at} has presentation for values the model does not declare`)
  }
  const values = new Set(items.map((item: {value?: unknown}) => item.value))
  const unknown = Object.keys(forms).filter((value) => !values.has(value))
  if (unknown.length > 0) {
    throw new Error(`The form for ${at} has values the model does not: ${unknown.join(', ')}`)
  }
  return items.map((item: Mutable) => {
    const itemForm = forms[item.value as string]
    if (!isRecord(itemForm)) return item
    if ('value' in itemForm) {
      throw new Error(
        `The form for ${at}.${String(item.value)} sets \`value\`, which the model owns`,
      )
    }
    return {...item, ...itemForm}
  })
}

/** A new definition with the form's properties layered on; the model's definition is not changed */
function applyForm(definition: AnyDefinition, form: Mutable, at: string): AnyDefinition {
  const {
    fields: fieldForms,
    of: memberForms,
    marks: markForms,
    styles: styleForms,
    lists: listForms,
    options,
    components,
    ...rest
  } = form
  const overridden = Object.keys(rest).filter((key) => !PRESENTATION_PROPERTIES.has(key))
  if (overridden.length > 0) {
    throw new Error(`The form for ${at} sets model properties: ${overridden.join(', ')}`)
  }
  const result: Mutable = {...definition, ...rest}
  const model = definition as {
    styles?: unknown
    lists?: unknown
    marks?: {decorators?: unknown; annotations?: readonly AnyDefinition[]}
  }

  if (isRecord(options)) {
    const owned = MODEL_OWNED_OPTIONS.filter((key) => key in options)
    if (owned.length > 0) {
      throw new Error(`The form for ${at} sets options the validator reads: ${owned.join(', ')}`)
    }
    result.options = {...(isRecord(definition.options) ? definition.options : {}), ...options}
  }
  if (isRecord(components)) {
    const existing = (definition as {components?: unknown}).components
    result.components = {...(isRecord(existing) ? existing : {}), ...components}
  }
  if (fieldForms !== undefined) {
    if (!isRecord(fieldForms) || !definition.fields) {
      throw new Error(`The form for ${at} has \`fields\`, but the model type has no fields`)
    }
    const names = new Set(definition.fields.map((field) => field.name))
    const unknown = Object.keys(fieldForms).filter((name) => !names.has(name))
    if (unknown.length > 0) {
      throw new Error(`The form for ${at} has fields the model does not: ${unknown.join(', ')}`)
    }
    result.fields = definition.fields.map((field) => {
      const fieldForm = fieldForms[field.name!]
      return isRecord(fieldForm) ? applyForm(field, fieldForm, `${at}.${field.name}`) : field
    })
  }
  if (memberForms !== undefined) {
    result.of = applyMembers(definition.of, memberForms, at)
  }
  if (styleForms !== undefined) {
    result.styles = applyValueForms(model.styles, styleForms, `${at}@styles`)
  }
  if (listForms !== undefined) {
    result.lists = applyValueForms(model.lists, listForms, `${at}@lists`)
  }
  if (isRecord(markForms)) {
    const marks: Mutable = {...model.marks}
    if (markForms.decorators !== undefined) {
      marks.decorators = applyValueForms(
        model.marks?.decorators,
        markForms.decorators,
        `${at}@decorators`,
      )
    }
    if (markForms.annotations !== undefined) {
      marks.annotations = applyMembers(
        model.marks?.annotations,
        markForms.annotations,
        `${at}@annotations`,
      )
    }
    result.marks = marks
  }
  return result as unknown as AnyDefinition
}

/**
 * Layers the forms onto the model, giving the schema types a Studio config takes. Stand-ins for
 * plugin types are left out: the plugin provides them.
 */
export function toStudioSchema(
  model: Model,
  forms: readonly FormLayer[] = [],
): SchemaTypeDefinition[] {
  const formsByType = new Map<string, FormLayer>()
  const typeNames = new Set(model.types.map((type) => type.name))
  for (const layer of forms) {
    if (!typeNames.has(layer.typeName)) {
      throw new Error(
        `There is a form for "${layer.typeName}", which model "${model.name}" does not have`,
      )
    }
    if (formsByType.has(layer.typeName)) {
      throw new Error(`There are two forms for "${layer.typeName}"`)
    }
    formsByType.set(layer.typeName, layer)
  }

  return model.types.map((type) => {
    const layer = formsByType.get(type.name)
    const definition = layer ? applyForm(type, {...layer.form}, type.name) : {...type}
    return definition as unknown as SchemaTypeDefinition
  })
}
