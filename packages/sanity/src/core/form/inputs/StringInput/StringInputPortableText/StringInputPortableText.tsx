import {
  type EditorConfig,
  type EditorEmittedEvent,
  EditorProvider,
  PortableTextEditable,
  defineSchema,
  useEditor,
} from '@portabletext/editor'
import {defineBehavior, forward, raise} from '@portabletext/editor/behaviors'
import {BehaviorPlugin, EventListenerPlugin} from '@portabletext/editor/plugins'
import {OneLinePlugin} from '@portabletext/plugin-one-line'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {stegaClean} from '@sanity/client/stega'
import * as stylex from '@stylexjs/stylex'
import {type RefObject, useCallback, useEffect, useState} from 'react'

import {StudioCard} from '../../../../astryx'
import {set, unset} from '../../../patch/patch'
import {type StringInputProps} from '../../../types/inputProps'
import {DeletedSegment} from '../../common/diff/string/segments'
import {UpdateReadOnlyPlugin} from '../../PortableText/PortableTextInput'
import {useOptimisticDiff} from './diff/useOptimisticDiff'
import {packageValue} from './packageValue'
import {unpackageValue} from './unpackageValue'

const FOCUS_RING = `var(--card-focus-ring-color, ${semantic['--sanity-color-focus-ring']})`

const SHADOW_0: string = `inset 0 0 0 1px ${semantic['--sanity-color-input-default-enabled-border']}`
const SHADOW_1: string = `inset 0 0 0 1px ${semantic['--sanity-color-input-default-hovered-border']}`
const SHADOW_2: string = `inset 0 0 0 ${semantic['--sanity-focus-ring-width']} ${FOCUS_RING}, inset 0 0 0 1px ${semantic['--sanity-color-input-default-enabled-border']}`
const SHADOW_3: string = `inset 0 0 0 1px ${semantic['--sanity-color-input-invalid-enabled-border']}`
const SHADOW_4: string = `inset 0 0 0 1px ${semantic['--sanity-color-input-invalid-hovered-border']}`

const styles = stylex.create({
  root: {
    display: 'block',
    flex: 1,
    minWidth: 0,
    position: 'relative',
  },
  // Based on the styling of a native text input: the editable carries the text, the representation
  // behind it draws the background and the border, and reads the state of the editable through its
  // marker.
  input: {
    alignItems: 'center',
    appearance: 'none',
    backgroundColor: 'transparent',
    backgroundImage: 'none',
    borderRadius: 0,
    borderWidth: 0,
    boxSizing: 'border-box',
    display: 'flex',
    fontFamily: 'inherit',
    fontSize: primitives['--sanity-font-text-2-font-size'],
    fontWeight: 400,
    lineHeight: `calc(${primitives['--sanity-font-text-2-line-height']} / ${primitives['--sanity-font-text-2-font-size']})`,
    margin: 0,
    outline: 'none',
    paddingBottom: `calc(${primitives['--sanity-space-3']} - ${primitives['--sanity-font-text-2-descender']})`,
    paddingLeft: primitives['--sanity-space-3'],
    paddingRight: primitives['--sanity-space-3'],
    paddingTop: `calc(${primitives['--sanity-space-3']} - ${primitives['--sanity-font-text-2-ascender']})`,
    position: 'relative',
    width: '100%',
    zIndex: 1,
  },
  inputEnabled: {
    '--input-fg-color': semantic['--sanity-color-input-default-enabled-fg'],
    'color': 'var(--input-fg-color)',
  },
  inputInvalid: {
    '--input-fg-color': semantic['--sanity-color-input-invalid-enabled-fg'],
    'color': 'var(--input-fg-color)',
  },
  inputReadOnly: {
    '--input-fg-color': semantic['--sanity-color-input-default-read-only-fg'],
    'color': 'var(--input-fg-color)',
  },
  inputReadOnlyInvalid: {
    '--input-fg-color': semantic['--sanity-color-input-invalid-read-only-fg'],
    'color': 'var(--input-fg-color)',
  },
  // A text value's line breaks show as lines, and long lines wrap
  multiline: {
    alignItems: 'flex-start',
    overflowWrap: 'anywhere',
    whiteSpace: 'pre-wrap',
  },
  placeholder: {
    paddingBottom: `calc(${primitives['--sanity-space-3']} - ${primitives['--sanity-font-text-2-descender']})`,
    paddingLeft: primitives['--sanity-space-3'],
    paddingRight: primitives['--sanity-space-3'],
    paddingTop: `calc(${primitives['--sanity-space-3']} - ${primitives['--sanity-font-text-2-ascender']})`,
  },
  representation: {
    borderRadius: primitives['--sanity-radius-2'],
    bottom: 0,
    display: 'block',
    left: 0,
    pointerEvents: 'none',
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 0,
  },
  representationEnabled: {
    backgroundColor: {
      default: semantic['--sanity-color-input-default-enabled-bg'],
      [stylex.when.siblingBefore(':hover')]: semantic['--sanity-color-input-default-hovered-bg'],
    },
    boxShadow: {
      default: SHADOW_0,
      [stylex.when.siblingBefore(':hover')]: SHADOW_1,
      [stylex.when.siblingBefore(':focus')]: SHADOW_2,
    },
  },
  representationInvalid: {
    backgroundColor: {
      default: semantic['--sanity-color-input-invalid-enabled-bg'],
      [stylex.when.siblingBefore(':hover')]: semantic['--sanity-color-input-invalid-hovered-bg'],
    },
    boxShadow: {
      default: SHADOW_3,
      [stylex.when.siblingBefore(':hover')]: SHADOW_4,
      [stylex.when.siblingBefore(':focus')]: SHADOW_2,
    },
  },
  representationReadOnly: {
    backgroundColor: semantic['--sanity-color-input-default-read-only-bg'],
    boxShadow: {
      default: SHADOW_0,
      [stylex.when.siblingBefore(':focus')]: SHADOW_2,
    },
  },
  representationReadOnlyInvalid: {
    backgroundColor: semantic['--sanity-color-input-invalid-read-only-bg'],
    boxShadow: {
      default: SHADOW_3,
      [stylex.when.siblingBefore(':focus')]: SHADOW_2,
    },
  },
})

/**
 * This string input implementation is powered by the Portable Text Editor. It's used when inline
 * diffs are switched on, but this will likely expand in the future to support features such as
 * presence carets, and eventually become the default/only input component.
 *
 * @hidden
 * @beta
 */
export function StringInputPortableText(props: StringInputProps) {
  return <PortableTextStringInput {...props} multiline={false} />
}

/**
 * The Portable Text Editor input behind {@link StringInputPortableText}. With `multiline`, the
 * value keeps its line breaks and wraps over as many lines as it needs, for a `text` field's
 * inline changes; the string stays one span, so the diff offsets are the same as a string's.
 *
 * @internal
 */
export function PortableTextStringInput(props: StringInputProps & {multiline: boolean}) {
  const {
    multiline,
    elementProps,
    onChange,
    value: definitiveValue,
    __unstable_computeDiff: computeDiff,
  } = props
  const {onFocus, onBlur, style, ref: focusRef} = elementProps

  const {diff, rangeDecorations, onOptimisticChange} = useOptimisticDiff({
    definitiveValue,
    computeDiff,
  })

  const handleEditorEvent = useCallback(
    (event: EditorEmittedEvent) => {
      if (event.type === 'focused') {
        onFocus(event.event)
        return
      }

      if (event.type === 'blurred') {
        onBlur(event.event)
        return
      }

      // The patch event occurs at the same time as user input, so it can be used to perform actions
      // in tandem with the user's input. e.g. as soon as they type.
      //
      // On patch, set the optimistic value used to create an optimistic diff that can be rendered
      // immediately to reflect the user's input that has not yet been committed.
      if (
        event.type === 'patch' &&
        event.patch.type === 'diffMatchPatch' &&
        event.patch.origin === 'local'
      ) {
        onOptimisticChange(event.patch.value)
        return
      }

      // The mutation event occurs after user input (there is a debounce or throttle period), so it
      // can be used to perform actions that are lower priority than rendering the user's input.
      //
      // On mutation, execute the relevant patches to commit the user's input.
      if (event.type === 'mutation') {
        const value = unpackageValue(event.value)
        const valueRemainsUndefined = typeof definitiveValue === 'undefined' && value === ''
        const valueBecomesUndefined = typeof definitiveValue !== 'undefined' && value === ''
        const valueHasChanged = value !== definitiveValue && !valueRemainsUndefined

        if (!valueHasChanged) {
          return
        }

        if (valueBecomesUndefined) {
          onChange(unset())
          return
        }

        onChange(set(value))
      }
    },
    [onFocus, onBlur, onOptimisticChange, definitiveValue, onChange],
  )

  const [initialConfig] = useState<EditorConfig>(() => ({
    initialValue: packageValue(props.value),
    readOnly: props.readOnly ?? false,
    schemaDefinition: defineSchema({}),
  }))

  const invalid = Boolean(props.validationError)
  const readOnly = props.readOnly ?? false

  const diffSegments = diff.type === 'string' ? diff.segments : undefined

  // Range decorations are used to render deleted diff segments. However, rendering a range
  // decoration necessitates that a range actually exists. In the instance that the entire value has
  // been deleted, there is no range to decorate.
  //
  // Instead, the placeholder is used to render the delete diff segment when the entire value has been
  // deleted.
  const renderPlaceholder = useCallback(() => {
    const isEntireValuedDeleted = diff.fromValue && diff.toValue === ''

    if (isEntireValuedDeleted && diffSegments) {
      return (
        <span {...stylex.props(styles.placeholder)}>
          <DeletedSegment segment={diffSegments[0]} />
        </span>
      )
    }

    return null
  }, [diff.fromValue, diff.toValue, diffSegments])

  return (
    <div {...stylex.props(styles.root)}>
      <EditorProvider initialConfig={initialConfig}>
        {!multiline && <OneLinePlugin />}
        <EventListenerPlugin on={handleEditorEvent} />
        <FocusBridgePlugin focusRef={focusRef} />
        <UpdateValuePlugin value={props.value} />
        <UpdateReadOnlyPlugin readOnly={props.readOnly ?? false} />
        <BehaviorPlugin
          behaviors={
            multiline
              ? [plainTextPasteBehaviour, plainTextLineBreakBehaviour]
              : [plainTextPasteBehaviour, plainTextOneLineBehaviour]
          }
        />
        <PortableTextEditable
          {...stylex.props(
            styles.input,
            readOnly
              ? invalid
                ? styles.inputReadOnlyInvalid
                : styles.inputReadOnly
              : invalid
                ? styles.inputInvalid
                : styles.inputEnabled,
            multiline && styles.multiline,
            stylex.defaultMarker(),
          )}
          style={style}
          renderPlaceholder={props.displayInlineChanges ? renderPlaceholder : undefined}
          rangeDecorations={props.displayInlineChanges ? rangeDecorations : undefined}
          data-testid="string-input-portable-text"
          data-multiline={multiline || undefined}
        />
      </EditorProvider>
      <StudioCard
        data-border
        xstyle={[
          styles.representation,
          readOnly
            ? invalid
              ? styles.representationReadOnlyInvalid
              : styles.representationReadOnly
            : invalid
              ? styles.representationInvalid
              : styles.representationEnabled,
        ]}
      />
    </div>
  )
}

/**
 * `EditorProvider` doesn't have a `value` prop. Instead, this custom PTE
 * plugin listens for the prop change and sends an `update value` event to the
 * editor.
 */
function UpdateValuePlugin(props: {value: string | undefined}) {
  const editor = useEditor()

  useEffect(() => {
    editor.send({
      type: 'update value',
      value: packageValue(props.value),
    })
  }, [editor, props.value])

  return null
}

/**
 * Bridges the `focusRef` from `PrimitiveField` to the PTE editor's `focus()` method.
 *
 * `PrimitiveField` calls `focusRef.current?.focus()` when `member.field.focused` becomes true
 * (e.g. during programmatic focus). Without this bridge, the ref remains unset and the
 * PTE-backed string input never receives focus.
 */
function FocusBridgePlugin(props: {focusRef: RefObject<{focus: () => void} | undefined>}) {
  const editor = useEditor()
  const {focusRef} = props

  useEffect(() => {
    focusRef.current = {focus: () => editor.send({type: 'focus'})}
    return () => {
      focusRef.current = undefined
    }
  }, [editor, focusRef])

  return null
}

/**
 * Convert pasted data to plain text.
 *
 * This is essential to allow pasting of data copied from Portable Text based fields. If pasting
 * Portable Text data was permitted, it would cause a conflict with the expected data structure.
 *
 * The pasted text is also cleaned of stega metadata (invisible unicode characters embedded by
 * e.g. `@sanity/client/stega`). This mirrors what the editor's own converters do when pasting
 * into regular Portable Text fields, but must be done explicitly here since raising `insert.text`
 * bypasses those converters.
 */
const plainTextPasteBehaviour = defineBehavior({
  on: 'clipboard.paste',
  actions: [
    (event) => [
      raise({
        type: 'insert.text',
        text: stegaClean(event.event.originEvent.dataTransfer.getData('text')),
      }),
    ],
  ],
})

/**
 * Remove new lines from inserted text.
 *
 * This ensures new lines are removed when pasting data copied from Portable Text based fields. Each
 * sequence of new line characters is replaced with a single space character.
 */
const plainTextOneLineBehaviour = defineBehavior({
  on: 'insert.text',
  actions: [
    ({event}) => [
      forward({
        type: 'insert.text',
        text: event.text.replaceAll(/\n+/g, ' '),
      }),
    ],
  ],
})

/**
 * A line break in a `text` value is a new line character in its one span, not a new block, so
 * the value stays a plain string.
 */
const plainTextLineBreakBehaviour = defineBehavior({
  on: 'insert.break',
  actions: [() => [raise({type: 'insert.text', text: '\n'})]],
})
