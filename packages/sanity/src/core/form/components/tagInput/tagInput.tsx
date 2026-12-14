import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {CloseIcon} from '@sanity/icons/Close'
import * as stylex from '@stylexjs/stylex'
import {
  type ChangeEvent,
  type FocusEvent,
  type HTMLProps,
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type RefAttributes,
} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {StudioCard} from '../../../astryx'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../../i18n/localeNamespaces'

const FOCUS_RING = `var(--card-focus-ring-color, ${semantic['--sanity-color-focus-ring']})`
const BORDER = `inset 0 0 0 1px ${semantic['--sanity-color-input-default-enabled-border']}`

const styles = stylex.create({
  root: {
    borderRadius: primitives['--sanity-radius-1'],
    boxShadow: BORDER,
    color: semantic['--sanity-color-input-default-enabled-fg'],
    position: 'relative',
  },
  rootEditable: {
    cursor: 'text',
  },
  rootFocused: {
    boxShadow: `inset 0 0 0 ${semantic['--sanity-focus-ring-width']} ${FOCUS_RING}, ${BORDER}`,
  },
  // Negative margins and the paddings of the items make the items wrap with a gap in between
  content: {
    lineHeight: 0,
    marginBlockStart: `calc(${primitives['--sanity-space-1']} * -1)`,
    marginInlineStart: `calc(${primitives['--sanity-space-1']} * -1)`,
    position: 'relative',
  },
  contentItem: {
    display: 'inline-block',
    paddingBlockStart: primitives['--sanity-space-1'],
    paddingInlineStart: primitives['--sanity-space-1'],
    verticalAlign: 'top',
  },
  // This is needed to make the ellipsis of the text work properly
  contentTag: {
    maxWidth: '100%',
  },
  input: {
    appearance: 'none',
    backgroundColor: 'transparent',
    backgroundImage: 'none',
    borderRadius: 0,
    borderWidth: 0,
    boxSizing: 'border-box',
    color: {
      'default': semantic['--sanity-color-input-default-enabled-fg'],
      ':disabled': semantic['--sanity-color-input-default-disabled-fg'],
    },
    display: 'block',
    fontFamily: 'inherit',
    fontSize: primitives['--sanity-font-text-2-font-size'],
    fontWeight: 400,
    lineHeight: `calc(${primitives['--sanity-font-text-2-line-height']} / ${primitives['--sanity-font-text-2-font-size']})`,
    margin: 0,
    maxWidth: '100%',
    minWidth: '1px',
    outline: 'none',
    paddingBottom: `calc(${primitives['--sanity-space-2']} - ${primitives['--sanity-font-text-2-descender']})`,
    paddingLeft: primitives['--sanity-space-2'],
    paddingRight: primitives['--sanity-space-2'],
    paddingTop: `calc(${primitives['--sanity-space-2']} - ${primitives['--sanity-font-text-2-ascender']})`,
  },
  placeholder: {
    left: 0,
    padding: primitives['--sanity-space-3'],
    pointerEvents: 'none',
    position: 'absolute',
    right: 0,
    top: 0,
  },
  placeholderText: {
    color: semantic['--sanity-color-input-default-enabled-placeholder'],
  },
  tagText: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
    paddingBlock: primitives['--sanity-space-2'],
    paddingLeft: primitives['--sanity-space-2'],
  },
  tagTextReadOnly: {
    paddingRight: primitives['--sanity-space-2'],
  },
})

export function TagInput(
  props: {
    readOnly?: boolean
    onChange?: (newValue: {value: string}[]) => void
    onFocus?: (event: FocusEvent) => void
    placeholder?: string
    value?: {value: string}[]
  } & Omit<HTMLProps<HTMLInputElement>, 'as' | 'onChange' | 'onFocus' | 'ref' | 'value'> &
    RefAttributes<HTMLInputElement>,
) {
  const {
    ref: forwardedRef,
    disabled,
    onChange,
    onFocus,
    placeholder: placeholderProp,
    readOnly,
    value = [],
    ...restProps
  } = props

  const {t} = useTranslation(studioLocaleNamespace)
  const [inputValue, setInputValue] = useState('')
  const enabled = !disabled && !readOnly
  const [focused, setFocused] = useState(false)
  const ref = useRef<HTMLInputElement | null>(null)
  const rootRef = useRef<HTMLDivElement | null>(null)

  useImperativeHandle<HTMLInputElement | null, HTMLInputElement | null>(
    forwardedRef,
    () => ref.current,
  )

  const handleRootPointerDown = useCallback((event: PointerEvent<HTMLDivElement>) => {
    const isTagElement =
      event.target instanceof HTMLElement && event.target.closest('[data-ui="Tag"]')

    if (isTagElement) return

    const inputElement = ref.current

    if (inputElement) {
      setTimeout(() => inputElement.focus(), 0)
    }
  }, [])

  const handleInputBlur = useCallback(() => {
    setFocused(false)
  }, [])

  const handleInputChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setInputValue(event.currentTarget.value)
  }, [])

  const handleInputFocus = useCallback(
    (event: FocusEvent) => {
      setFocused(true)
      if (onFocus) onFocus(event)
    },
    [onFocus],
  )

  const handleInputKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        event.preventDefault()
        event.stopPropagation()

        if (onChange && inputValue) {
          const newValue = value.concat([{value: inputValue}])

          setInputValue('')

          if (onChange) onChange(newValue)
        }
      }
    },
    [inputValue, onChange, value],
  )

  const handleTagRemove = useCallback(
    (index: number) => {
      if (!onChange) return

      const newValue = value.slice(0)

      newValue.splice(index, 1)

      onChange(newValue)
    },
    [onChange, value],
  )

  useEffect(() => {
    const inputElement = ref.current

    if (inputElement) {
      inputElement.style.width = '0'
      inputElement.style.width = `calc(${inputElement.scrollWidth}px + 1rem)`
    }
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- pre-existing violation, to be fixed in a follow-up
  }, [inputValue])

  return (
    <StudioCard
      data-disabled={disabled ? '' : undefined}
      data-focused={focused ? '' : undefined}
      data-read-only={readOnly ? '' : undefined}
      data-ui="TagInput"
      onPointerDown={handleRootPointerDown}
      overflow="auto"
      padding={1}
      ref={rootRef}
      xstyle={[
        styles.root,
        !readOnly && styles.rootEditable,
        focused && !readOnly && styles.rootFocused,
      ]}
    >
      {enabled && (
        <div {...stylex.props(styles.placeholder)} hidden={Boolean(inputValue || value.length)}>
          <Text
            display="block"
            maxLines={1}
            hasTruncateTooltip={false}
            hasCapsize
            xstyle={styles.placeholderText}
          >
            {placeholderProp
              ? placeholderProp
              : t('inputs.tags.placeholder', {
                  context:
                    typeof window !== 'undefined' && 'ontouchstart' in window ? 'touch' : undefined,
                })}
          </Text>
        </div>
      )}

      <div {...stylex.props(styles.content)}>
        {value.map((tag, tagIndex) => (
          <div key={`tag-${tagIndex}`} {...stylex.props(styles.contentItem, styles.contentTag)}>
            <Tag
              enabled={enabled}
              index={tagIndex}
              muted={!enabled}
              onRemove={handleTagRemove}
              tag={tag}
            />
          </div>
        ))}

        <div key="tag-input" {...stylex.props(styles.contentItem)}>
          <input
            {...restProps}
            {...stylex.props(styles.input)}
            disabled={!enabled}
            onBlur={handleInputBlur}
            onChange={handleInputChange}
            onFocus={handleInputFocus}
            onKeyDown={handleInputKeyDown}
            ref={ref}
            type="text"
            value={inputValue}
          />
        </div>
      </div>
    </StudioCard>
  )
}

function Tag(props: {
  enabled: boolean
  index: number
  muted?: boolean
  onRemove: (index: number) => void
  tag: {value: string}
}) {
  const {enabled, index, muted, onRemove, tag} = props

  const handleRemoveClick = useCallback(() => {
    onRemove(index)
  }, [index, onRemove])

  return (
    <StudioCard data-ui="Tag" radius={2} tone="transparent">
      <HStack align="center" gap={1}>
        <div
          {...stylex.props(styles.tagText, !enabled && styles.tagTextReadOnly)}
          data-testid="tag-input-tag-text"
        >
          <Text
            color={muted ? 'secondary' : 'inherit'}
            display="block"
            maxLines={1}
            hasTruncateTooltip={false}
            hasCapsize
          >
            {tag.value}
          </Text>
        </div>
        {enabled && (
          <Button
            icon={CloseIcon}
            mode="bleed"
            onClick={handleRemoveClick}
            tooltipProps={{content: 'Remove'}}
          />
        )}
      </HStack>
    </StudioCard>
  )
}
