import {
  type EditorSelection,
  type InvalidValueResolution,
  type Patch,
  type PortableTextEditor,
  type RangeDecoration,
} from '@portabletext/editor'
import {type PortableTextMemberSchemaTypes} from '@portabletext/sanity-bridge'
import {
  type ArraySchemaType,
  type AssetSource,
  type BooleanSchemaType,
  type CrossDatasetReferenceValue,
  type FileValue,
  type GeopointValue,
  type ImageValue,
  type NumberSchemaType,
  type ObjectSchemaType,
  type Path,
  type PortableTextBlock,
  type TypedObject,
  type ReferenceValue,
  type SchemaType,
  type SlugValue,
  type StringSchemaType,
} from '@sanity/types'
import {
  type BaseSyntheticEvent,
  type ClipboardEvent as ReactClipboardEvent,
  type ClipboardEventHandler,
  type ComponentType,
  type CSSProperties,
  type FocusEvent as ReactFocusEvent,
  type FocusEventHandler,
  type FormEventHandler,
  type RefObject,
} from 'react'

import {type PatchEvent} from '../patch/PatchEvent'
import {type FormPatch} from '../patch/types'
import {type FormFieldGroup} from '../store/types/fieldGroup'
import {
  type ArrayOfObjectsFormNode,
  type ArrayOfPrimitivesFormNode,
  type BooleanFormNode,
  type NumberFormNode,
  type ObjectFormNode,
  type StringFormNode,
} from '../store/types/nodes'
import {type UploaderResolver} from '../studio/uploads/types'
import {
  type RenderBlockActionsCallback,
  type ArrayInputFunctionsProps,
  type PortableTextMarker,
  type RenderCustomMarkers,
} from './_transitional'
import {type ArrayInputInsertEvent, type ArrayInputMoveItemEvent, type UploadEvent} from './event'
import {
  type RenderAnnotationCallback,
  type RenderArrayOfObjectsItemCallback,
  type RenderArrayOfPrimitivesItemCallback,
  type RenderBlockCallback,
  type RenderFieldCallback,
  type RenderInputCallback,
  type RenderPreviewCallback,
} from './renderCallback'

/**
 * @hidden
 * @beta */
export interface OnPathFocusPayload {
  selection?: EditorSelection
}

/**
 * @hidden
 * @beta */
export interface InputOnSelectFileFunctionProps {
  assetSource: AssetSource
  schemaType: SchemaType
  file: File
}

/**
 * @hidden
 * @public */
export interface BaseInputProps {
  renderDefault: (props: InputProps) => React.JSX.Element
  /**
   * Whether the input should display inline changes. Inline changes express how a field's value
   * differs from its upstream version. Unlike custom diff components, inline changes is a mode
   * that allows the input component itself to display the change in situ.
   */
  displayInlineChanges: boolean
}

/**
 * @hidden
 * @public */
export interface ObjectInputProps<
  T = Record<string, any>,
  S extends ObjectSchemaType = ObjectSchemaType,
>
  extends BaseInputProps, Omit<ObjectFormNode<T, S>, '_allMembers' | 'displayInlineChanges'> {
  /**
   * @hidden
   * @beta */
  groups: FormFieldGroup[]

  /**
   * @hidden
   * @beta */
  onChange: (patch: FormPatch | FormPatch[] | PatchEvent) => void

  /**
   * @hidden
   * @beta */
  onFieldCollapse: (fieldName: string) => void

  /**
   * @hidden
   * @beta */
  onFieldExpand: (fieldName: string) => void

  /**
   * @hidden
   * @beta */
  onFieldSetCollapse: (fieldSetName: string) => void

  /**
   * @hidden
   * @beta */
  onFieldSetExpand: (fieldSetName: string) => void

  /**
   * @hidden
   * @beta */
  onFieldGroupSelect: (groupName: string) => void

  /**
   * @hidden
   * @beta */
  onPathFocus: (path: Path) => void

  /**
   * @hidden
   * @beta */
  onFieldOpen: (fieldName: string) => void

  /**
   * @hidden
   * @beta */
  onFieldClose: (fieldName: string) => void

  /**
   * @hidden
   * @beta */
  renderAnnotation?: RenderAnnotationCallback

  /**
   * @hidden
   * @beta */
  renderBlock?: RenderBlockCallback

  /**
   * @hidden
   * @beta */
  renderInput: RenderInputCallback

  /**
   * @hidden
   * @beta */
  renderField: RenderFieldCallback

  /**
   * @hidden
   * @beta */
  renderInlineBlock?: RenderBlockCallback

  /**
   * @hidden
   * @beta */
  renderItem: RenderArrayOfObjectsItemCallback

  /**
   * @hidden
   * @beta */
  renderPreview: RenderPreviewCallback

  /**
   * @hidden
   * @beta */
  elementProps: ComplexElementProps
}

/**
 * @hidden
 * @public */
export interface ArrayOfObjectsInputProps<
  T extends {_key: string} = {_key: string},
  S extends ArraySchemaType = ArraySchemaType,
>
  extends BaseInputProps, Omit<ArrayOfObjectsFormNode<T[], S>, 'displayInlineChanges'> {
  /**
   * @hidden
   * @beta */
  arrayFunctions?: ComponentType<ArrayInputFunctionsProps<T, S>>

  /**
   * @hidden
   * @beta */
  // Data manipulation callbacks special for array inputs
  onChange: (patch: FormPatch | FormPatch[] | PatchEvent) => void

  /**
   * @hidden
   * @beta */
  onItemAppend: (item: T) => void

  /**
   * @hidden
   * @beta */
  onItemPrepend: (item: T) => void

  /**
   * @hidden
   * @beta */
  onItemRemove: (itemKey: string) => void

  /**
   * @hidden
   * @beta */
  onItemMove: (event: ArrayInputMoveItemEvent) => void

  /**
   * @hidden
   * @beta */
  onInsert: (event: ArrayInputInsertEvent<T>) => void

  /**
   * @hidden
   * @beta */
  resolveInitialValue: (type: SchemaType, params: Record<string, unknown>) => Promise<T>

  /**
   * @hidden
   * @beta */
  resolveUploader: UploaderResolver<ObjectSchemaType>

  /**
   * @hidden
   * @beta */
  onUpload?: (event: UploadEvent) => void

  /**
   * @hidden
   * @beta */
  onSelectFile?: (props: InputOnSelectFileFunctionProps) => void

  /**
   * @hidden
   * @beta */
  onPathFocus: (path: Path, payload?: OnPathFocusPayload) => void

  /**
   * for array inputs using expand/collapse semantics for items
   *
   * @hidden
   * @beta
   */
  onItemCollapse: (itemKey: string) => void

  /**
   * @hidden
   * @beta */
  onItemExpand: (itemKey: string) => void

  /**
   * for array inputs using modal open/close semantics for items
   *
   * @hidden
   * @beta
   */
  onItemOpen: (path: Path) => void

  /**
   * @hidden
   * @beta */
  onItemClose: () => void

  /**
   * @hidden
   * @beta */
  renderAnnotation?: RenderAnnotationCallback

  /**
   * @hidden
   * @beta */
  renderBlock?: RenderBlockCallback

  /**
   * @hidden
   * @beta */
  renderInlineBlock?: RenderBlockCallback

  /**
   * @hidden
   * @beta */
  renderField: RenderFieldCallback

  /**
   * @hidden
   * @beta */
  renderInput: RenderInputCallback

  /**
   * @hidden
   * @beta */
  renderItem: RenderArrayOfObjectsItemCallback

  /**
   * @hidden
   * @beta */
  renderPreview: RenderPreviewCallback

  /**
   * @hidden
   * @beta */
  elementProps: ComplexElementProps
}

/**
 * @hidden
 * @beta */
export type ArrayOfPrimitivesElementType<T extends any[]> = T extends (infer K)[] ? K : unknown

/**
 * @hidden
 * @public */
export interface ArrayOfPrimitivesInputProps<
  T extends string | boolean | number = string | boolean | number,
  S extends ArraySchemaType = ArraySchemaType,
>
  extends BaseInputProps, Omit<ArrayOfPrimitivesFormNode<T[], S>, 'displayInlineChanges'> {
  /**
   * @hidden
   * @beta */
  arrayFunctions?: ComponentType<ArrayInputFunctionsProps<T, S>>

  // note: not a priority to support collapsible arrays right now
  onSetCollapsed: (collapsed: boolean) => void

  /**
   * @hidden
   * @beta */
  onChange: (patch: FormPatch | FormPatch[] | PatchEvent) => void

  /**
   * @hidden
   * @beta */
  onItemAppend: (item: ArrayOfPrimitivesElementType<T[]>) => void

  /**
   * @hidden
   * @beta */
  onItemPrepend: (item: ArrayOfPrimitivesElementType<T[]>) => void

  /**
   * @hidden
   * @beta */
  onItemRemove: (index: number) => void

  /**
   * @hidden
   * @beta */
  onMoveItem: (event: ArrayInputMoveItemEvent) => void

  /**
   * @hidden
   * @beta */
  onInsert: (event: {items: T[]; position: 'before' | 'after'; referenceIndex: number}) => void

  /**
   * @hidden
   * @beta */
  resolveUploader: UploaderResolver<NumberSchemaType | BooleanSchemaType | StringSchemaType>

  /**
   * @hidden
   * @beta */
  onUpload: (event: UploadEvent) => void

  /**
   * @hidden
   * @beta */
  onIndexFocus: (index: number) => void

  /**
   * @hidden
   * @beta */
  renderAnnotation?: RenderAnnotationCallback

  /**
   * @hidden
   * @beta */
  renderBlock?: RenderBlockCallback

  /**
   * @hidden
   * @beta */
  renderInlineBlock?: RenderBlockCallback

  /**
   * @hidden
   * @beta */
  renderInput: RenderInputCallback

  /**
   * @hidden
   * @beta */
  renderItem: RenderArrayOfPrimitivesItemCallback

  /**
   * @hidden
   * @beta */
  renderPreview: RenderPreviewCallback

  /**
   * @hidden
   * @beta */
  elementProps: ComplexElementProps
}

/**
 * @hidden
 * @public */
export interface PrimitiveInputElementProps {
  'value'?: string
  'id': string
  'readOnly': boolean
  'placeholder'?: string
  'autoComplete'?: string
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  'onChange': FormEventHandler
  'onFocus': FocusEventHandler
  'onBlur': FocusEventHandler
  'onPaste'?: ClipboardEventHandler
  'ref': RefObject<any>
  'aria-describedby': string | undefined
  'style': Pick<CSSProperties, 'anchorName'>
}

/**
 * @hidden
 * @beta */
export interface ComplexElementProps {
  'id': string
  'onFocus': FocusEventHandler
  'onBlur': FocusEventHandler
  'ref': RefObject<any>
  'aria-describedby': string | undefined
  'autoComplete'?: string
  'style': Pick<CSSProperties, 'anchorName'>
}

/**
 * @hidden
 * @public */
export interface StringInputProps<S extends StringSchemaType = StringSchemaType>
  extends BaseInputProps, Omit<StringFormNode<S>, 'displayInlineChanges'> {
  /**
   * @hidden
   * @beta */
  onChange: (patch: FormPatch | FormPatch[] | PatchEvent) => void
  validationError?: string
  /**
   * @hidden
   * @beta */
  elementProps: PrimitiveInputElementProps
}

/**
 * @hidden
 * @public */
export interface NumberInputProps<S extends NumberSchemaType = NumberSchemaType>
  extends BaseInputProps, Omit<NumberFormNode<S>, 'displayInlineChanges'> {
  /**
   * @hidden
   * @beta */
  onChange: (patch: FormPatch | FormPatch[] | PatchEvent) => void
  validationError?: string
  /**
   * @hidden
   * @beta */
  elementProps: PrimitiveInputElementProps
}

/**
 * @hidden
 * @public */
export interface BooleanInputProps<S extends BooleanSchemaType = BooleanSchemaType>
  extends BaseInputProps, Omit<BooleanFormNode<S>, 'displayInlineChanges'> {
  /**
   * @hidden
   * @beta */
  onChange: (patch: FormPatch | FormPatch[] | PatchEvent) => void

  /**
   * A shorthand aggregation of any validation errors the input currently have
   * Will be falsey if no error.
   * In the case of multiple errors it will be a newline delimited string of each error message
   * For advanced use cases use the ´validation´ prop which contains more levels and details
   */
  validationError?: string
  /**
   * @hidden
   * @beta */
  elementProps: PrimitiveInputElementProps
}

/**
 * @hidden
 * @beta */
export type PrimitiveInputProps = StringInputProps | BooleanInputProps | NumberInputProps

/**
 * Component props for the {@link PortableTextInput} React component.
 *
 * Extends {@link ArrayOfObjectsInputProps}.
 *
 * @public
 * */
export interface PortableTextInputProps extends ArrayOfObjectsInputProps<
  PortableTextBlock,
  ArraySchemaType<PortableTextBlock>
> {
  /**
   * A React Ref that can reference the underlying editor instance
   */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  editorRef?: React.RefObject<PortableTextEditor | null>
  /**
   * Option to hide the default toolbar
   */
  hideToolbar?: boolean
  /**
   * Assign hotkeys that can be attached to custom editing functions
   *
   * @deprecated Use a Behavior in a `components.portableText.plugins` component instead.
   * {@link https://www.portabletext.org/concepts/behavior/ | Behaviors} can listen to
   * `keyboard.keydown` and raise any editor event.
   * Render the plugin before `props.renderDefault(props)`: Behaviors for the same event
   * compete, and the first one registered wins.
   * Studio handles its built-in mark shortcuts (`mod+b`, `mod+i`, `mod+u` and `mod+'`)
   * before plugin keyboard Behaviors.
   * A plugin keyboard Behavior can't replace these shortcuts.
   *
   * Install `@portabletext/keyboard-shortcuts` to use the shortcut helper in this example.
   *
   * @example Toggle bold with Ctrl+Shift+B
   * ```tsx
   * import {defineBehavior, raise} from '@portabletext/editor/behaviors'
   * import {BehaviorPlugin} from '@portabletext/editor/plugins'
   * import {createKeyboardShortcut} from '@portabletext/keyboard-shortcuts'
   * import {defineField, type PortableTextPluginsProps} from 'sanity'
   *
   * const boldShortcut = createKeyboardShortcut({
   *   default: [{code: 'KeyB', ctrl: true, shift: true}],
   * })
   *
   * const boldBehavior = defineBehavior({
   *   on: 'keyboard.keydown',
   *   guard: ({event}) => boldShortcut.guard(event.originEvent),
   *   actions: [() => [raise({type: 'decorator.toggle', decorator: 'strong'})]],
   * })
   *
   * function HotkeyPlugins(props: PortableTextPluginsProps) {
   *   return (
   *     <>
   *       <BehaviorPlugin behaviors={[boldBehavior]} />
   *       {props.renderDefault(props)}
   *     </>
   *   )
   * }
   *
   * defineField({
   *   name: 'body',
   *   type: 'array',
   *   of: [{type: 'block'}],
   *   components: {portableText: {plugins: HotkeyPlugins}},
   * })
   * ```
   */
  hotkeys?: HotkeyOptions
  /**
   * Whether the input is activated and should receive events on mount.
   * By default, this value is set to `true`
   */
  initialActive?: boolean
  /**
   * Whether the input is _initially_ open in fullscreen mode
   */
  initialFullscreen?: boolean
  /**
   * Array of {@link PortableTextMarker} with meta data connected to the content.
   * @deprecated will be removed in the next major version of Sanity Studio.
   * Use the `renderBlock` interface instead.
   */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  markers?: PortableTextMarker[]
  /**
   * Returns changes from the underlying editor
   */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  onEditorChange?: (change: EditorChange, editor: PortableTextEditor) => void
  /**
   * Optional callback for when the editor goes into or out of full screen mode
   * @hidden
   * @beta
   */
  onFullScreenChange?: (isFullScreen: boolean) => void
  /**
   * Custom copy function
   *
   * @deprecated Use a Behavior in a `components.portableText.plugins` component instead.
   * A {@link https://www.portabletext.org/concepts/behavior/ | Behavior} on `clipboard.copy`
   * can write to `event.originEvent.dataTransfer`. A Behavior whose guard passes replaces the
   * editor's copy.
   * Render the plugin before `props.renderDefault(props)`: Behaviors for the same event
   * compete, and the first one registered wins.
   *
   * @example Copy the selection as plain text only
   * ```tsx
   * import {defineBehavior, effect} from '@portabletext/editor/behaviors'
   * import {BehaviorPlugin} from '@portabletext/editor/plugins'
   * import {getSelectionText} from '@portabletext/editor/selectors'
   * import {defineField, type PortableTextPluginsProps} from 'sanity'
   *
   * const copyBehavior = defineBehavior({
   *   on: 'clipboard.copy',
   *   actions: [
   *     ({snapshot, event}) => [
   *       effect(() => {
   *         event.originEvent.dataTransfer.setData('text/plain', getSelectionText(snapshot))
   *       }),
   *     ],
   *   ],
   * })
   *
   * function CopyPlugins(props: PortableTextPluginsProps) {
   *   return (
   *     <>
   *       <BehaviorPlugin behaviors={[copyBehavior]} />
   *       {props.renderDefault(props)}
   *     </>
   *   )
   * }
   *
   * defineField({
   *   name: 'body',
   *   type: 'array',
   *   of: [{type: 'block'}],
   *   components: {portableText: {plugins: CopyPlugins}},
   * })
   * ```
   */
  onCopy?: OnCopyFn
  /**
   * Custom paste function
   *
   * @deprecated Use a Behavior in a `components.portableText.plugins` component instead.
   * A {@link https://www.portabletext.org/concepts/behavior/ | Behavior} on `clipboard.paste`
   * can read `event.originEvent.dataTransfer` and raise `insert.blocks` or `insert.text`.
   * Pastes that no Behavior handles fall through to the editor's paste.
   * Render the plugin before `props.renderDefault(props)`: rendered after it, Studio's own
   * URL paste handling runs first and wins.
   *
   * @example Paste the clipboard as plain text only
   * ```tsx
   * import {defineBehavior, raise} from '@portabletext/editor/behaviors'
   * import {BehaviorPlugin} from '@portabletext/editor/plugins'
   * import {defineField, type PortableTextPluginsProps} from 'sanity'
   *
   * const pasteBehavior = defineBehavior({
   *   on: 'clipboard.paste',
   *   guard: ({event}) => {
   *     const text = event.originEvent.dataTransfer.getData('text/plain')
   *     return text ? {text} : false
   *   },
   *   actions: [(_, {text}) => [raise({type: 'insert.text', text})]],
   * })
   *
   * function PastePlugins(props: PortableTextPluginsProps) {
   *   return (
   *     <>
   *       <BehaviorPlugin behaviors={[pasteBehavior]} />
   *       {props.renderDefault(props)}
   *     </>
   *   )
   * }
   *
   * defineField({
   *   name: 'body',
   *   type: 'array',
   *   of: [{type: 'block'}],
   *   components: {portableText: {plugins: PastePlugins}},
   * })
   * ```
   */
  onPaste?: OnPasteFn
  /**
   * Function to render custom block actions
   * @deprecated will be removed in the next major version of Sanity Studio.
   * Use the `renderBlock` interface instead.
   */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  renderBlockActions?: RenderBlockActionsCallback
  /**
   * Function to render custom markers
   * @deprecated will be removed in the next major version of Sanity Studio.
   * Use the `renderBlock` interface instead.
   */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  renderCustomMarkers?: RenderCustomMarkers
  /**
   * Array of {@link RangeDecoration} that can be used to decorate the content.
   */
  rangeDecorations?: RangeDecoration[]
}

/**
 * @hidden
 * @public */
export type InputProps =
  | ArrayOfObjectsInputProps
  | ArrayOfPrimitivesInputProps
  | BooleanInputProps
  | NumberInputProps
  | ObjectInputProps
  | ObjectInputProps<CrossDatasetReferenceValue>
  | ObjectInputProps<FileValue>
  | ObjectInputProps<GeopointValue>
  | ObjectInputProps<ImageValue>
  | ObjectInputProps<ReferenceValue>
  | ObjectInputProps<SlugValue>
  | PortableTextInputProps
  | StringInputProps

/**
 * Hotkeys for the deprecated `hotkeys` prop of the Portable Text input in Sanity Studio.
 *
 * @remarks
 * This is Studio's own version of the editor's `HotkeyOptions` type, with the same shape.
 */
export type HotkeyOptions = {
  marks?: Record<string, string>
  // oxlint-disable-next-line no-deprecated -- the legacy editor class is part of the callback signature
  custom?: Record<string, (event: BaseSyntheticEvent, editor: PortableTextEditor) => void>
}

/**
 * Custom copy handler for the deprecated `onCopy` prop of the Portable Text input in Sanity Studio.
 *
 * @remarks
 * This is Studio's own version of the editor's `OnCopyFn` type, with the same shape.
 */
export type OnCopyFn = (
  event: ReactClipboardEvent<HTMLDivElement | HTMLSpanElement>,
) => undefined | unknown

/**
 * What an `onPaste` handler can return.
 *
 * @remarks
 * This is Studio's own version of the editor's `OnPasteResult` type, with the same shape.
 */
export type OnPasteResult =
  | {
      insert?: TypedObject[]
      path?: Path
    }
  | undefined

/**
 * Data passed to the `onPaste` handler when content is pasted into a
 * Portable Text editor in Sanity Studio.
 *
 * @beta
 * @remarks
 * This is Studio's own version of the editor's `PasteData` type.
 * The `schemaTypes` field contains Sanity-specific
 * `PortableTextMemberSchemaTypes` instead of the editor's `EditorSchema`.
 */
export type PasteData = {
  event: ReactClipboardEvent
  path: Path
  schemaTypes: PortableTextMemberSchemaTypes
  value: PortableTextBlock[] | undefined
}

/**
 * Custom paste handler for Portable Text in Sanity Studio.
 *
 * @beta
 * @remarks
 * It is encouraged not to return `Promise<undefined>` from the `OnPasteFn` as
 * a mechanism to fall back to the native paste behaviour. This doesn't work in
 * all cases. Always return plain `undefined` if possible.
 */
export type OnPasteFn = (data: PasteData) => OnPasteResult | Promise<OnPasteResult>

/**
 * Studio-owned change types emitted by the Portable Text editor.
 *
 * These types mirror the editor's internal event types but are owned by Studio
 * to decouple Studio's public callback interface from the editor's internals.
 * The `EditorChangePlugin` in `PortableTextInput.tsx` translates
 * `EditorEmittedEvent`s into these change types.
 *
 * `error` and `loading` stay in the union for compatibility. `@portabletext/editor`
 * v8 no longer emits the events that produced them.
 *
 * @public
 */
export type EditorChange =
  | {type: 'blur'; event: ReactFocusEvent<HTMLDivElement>}
  | {type: 'error'; name: string; level: 'warning' | 'error'; description: string; data?: unknown}
  | {type: 'focus'; event: ReactFocusEvent<HTMLDivElement>}
  | {
      type: 'invalidValue'
      resolution: InvalidValueResolution | null
      value: PortableTextBlock[] | undefined
    }
  | {type: 'loading'; isLoading: boolean}
  | {type: 'mutation'; patches: Patch[]; snapshot: PortableTextBlock[] | undefined}
  | {type: 'patch'; patch: Patch}
  | {type: 'ready'}
  | {type: 'connection'; value: 'online' | 'offline'}
  | {type: 'redo'; patches: Patch[]; snapshot: PortableTextBlock[] | undefined}
  | {type: 'selection'; selection: EditorSelection}
  | {type: 'undo'; patches: Patch[]; snapshot: PortableTextBlock[] | undefined}
  | {type: 'unset'; previousValue: PortableTextBlock[]}
  | {type: 'value'; value: PortableTextBlock[] | undefined}
