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
import {stegaClean} from '@sanity/client/stega'
import {Card, useRootTheme, useTheme_v2 as useThemeV2} from '@sanity/ui'
import {clsx} from 'clsx'
import {
  type ComponentProps,
  type CSSProperties,
  type RefObject,
  useCallback,
  useEffect,
  useState,
} from 'react'

import {set, unset} from '../../../patch/patch'
import {type StringInputProps} from '../../../types/inputProps'
import {DeletedSegment} from '../../common/diff/string/segments'
import {stringDiffContainerStyles} from '../../common/diff/string/styles.css'
import {UpdateReadOnlyPlugin} from '../../PortableText/PortableTextInput'
import {useOptimisticDiff} from './diff/useOptimisticDiff'
import {packageValue} from './packageValue'
import {
  responsiveInputPaddingStyle,
  textInputBaseStyle,
  textInputFontSizeStyle,
  type TextInputInputStyleProps,
  textInputRepresentationStyle,
  type TextInputRepresentationStyleProps,
  type TextInputResponsivePaddingStyleProps,
  textInputRootStyle,
} from './styles'
import {root} from './styles.css'
import {unpackageValue} from './unpackageValue'

const INVALID_CLASS_NAME = 'invalid'
const FONT_SIZE = [2]
const PADDING = [3]
const RADIUS = [2]
const SPACE = [3]

function StyledInput(
  props: TextInputInputStyleProps &
    TextInputResponsivePaddingStyleProps &
    ComponentProps<typeof PortableTextEditable>,
) {
  const {
    $fontSize,
    $iconLeft,
    $iconRight,
    $padding,
    $scheme,
    $space,
    $tone,
    $weight,
    className,
    style,
    ...rest
  } = props
  const theme = useThemeV2()
  const rootStyle = textInputRootStyle()
  const baseStyle = textInputBaseStyle({$fontSize, $scheme, $tone, $weight}, theme)
  const paddingStyle = responsiveInputPaddingStyle(
    {$fontSize, $iconLeft, $iconRight, $padding, $space},
    theme,
  )
  const fontSizeStyle = textInputFontSizeStyle({$fontSize, $scheme, $tone, $weight}, theme)

  return (
    <PortableTextEditable
      {...rest}
      className={clsx(
        rootStyle.className,
        baseStyle.className,
        paddingStyle.className,
        fontSizeStyle.className,
        stringDiffContainerStyles,
        className,
      )}
      style={
        {
          ...rootStyle.vars,
          ...baseStyle.vars,
          ...paddingStyle.vars,
          ...fontSizeStyle.vars,
          ...style,
        } as CSSProperties
      }
    />
  )
}

function StyledEditorRepresentation(
  props: TextInputRepresentationStyleProps & ComponentProps<typeof Card>,
) {
  const {
    $hasPrefix,
    $hasSuffix,
    $scheme,
    $tone,
    $unstableDisableFocusRing,
    className,
    style,
    ...rest
  } = props
  const theme = useThemeV2()
  const representationStyle = textInputRepresentationStyle(
    {$hasPrefix, $hasSuffix, $scheme, $tone, $unstableDisableFocusRing},
    theme,
  )

  return (
    <Card
      {...rest}
      className={clsx(representationStyle.className, className)}
      style={{...representationStyle.vars, ...style} as CSSProperties}
    />
  )
}

function StyledPlaceholder(props: TextInputResponsivePaddingStyleProps & ComponentProps<'span'>) {
  const {$fontSize, $iconLeft, $iconRight, $padding, $space, className, style, ...rest} = props
  const theme = useThemeV2()
  const paddingStyle = responsiveInputPaddingStyle(
    {$fontSize, $iconLeft, $iconRight, $padding, $space},
    theme,
  )

  return (
    <span
      {...rest}
      className={clsx(paddingStyle.className, className)}
      style={{...paddingStyle.vars, ...style} as CSSProperties}
    />
  )
}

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

  const rootTheme = useRootTheme()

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
        <StyledPlaceholder $fontSize={FONT_SIZE} $space={SPACE} $padding={PADDING}>
          <DeletedSegment segment={diffSegments[0]} />
        </StyledPlaceholder>
      )
    }

    return null
  }, [diff.fromValue, diff.toValue, diffSegments])

  return (
    <div className={root}>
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
        <StyledInput
          className={props.validationError ? INVALID_CLASS_NAME : undefined}
          style={style}
          renderPlaceholder={props.displayInlineChanges ? renderPlaceholder : undefined}
          rangeDecorations={props.displayInlineChanges ? rangeDecorations : undefined}
          $fontSize={FONT_SIZE}
          $space={SPACE}
          $padding={PADDING}
          $scheme={rootTheme.scheme}
          $tone={rootTheme.tone}
          data-scheme={rootTheme.scheme}
          data-tone={rootTheme.tone}
          data-testid="string-input-portable-text"
          data-multiline={multiline || undefined}
        />
      </EditorProvider>
      <StyledEditorRepresentation
        radius={RADIUS}
        $scheme={rootTheme.scheme}
        $tone={rootTheme.tone}
        data-scheme={rootTheme.scheme}
        data-tone={rootTheme.tone}
        data-border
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
