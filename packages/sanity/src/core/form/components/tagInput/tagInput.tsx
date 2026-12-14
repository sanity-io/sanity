import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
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

import {Box, Card, Flex, isHTMLElement, Text} from '../../../../kit'
import {sx} from '../../../../kit/sx'
import {Button} from '../../../../ui-components/button/Button'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../../i18n/localeNamespaces'

const styles = stylex.create({
  root: {
    position: 'relative',
    borderRadius: primitives['--sanity-radius-1'],
    color: semantic['--sanity-color-input-default-enabled-fg'],
    boxShadow: `inset 0 0 0 ${primitives['--sanity-size-border-width']} ${semantic['--sanity-color-input-default-enabled-border']}`,
  },
  rootFocused: {
    boxShadow: `inset 0 0 0 ${semantic['--sanity-focus-ring-width']} var(--card-focus-ring-color), inset 0 0 0 ${primitives['--sanity-size-border-width']} ${semantic['--sanity-color-input-default-enabled-border']}`,
  },
  rootEnabled: {
    cursor: 'text',
  },
  content: {
    position: 'relative',
    lineHeight: 0,
    marginTop: `calc(${primitives['--sanity-space-1']} * -1)`,
    marginRight: 0,
    marginBottom: 0,
    marginLeft: `calc(${primitives['--sanity-space-1']} * -1)`,
  },
  contentItem: {
    display: 'inline-block',
    verticalAlign: 'top',
    paddingTop: primitives['--sanity-space-1'],
    paddingRight: 0,
    paddingBottom: 0,
    paddingLeft: primitives['--sanity-space-1'],
  },
  input: {
    appearance: 'none',
    backgroundColor: 'transparent',
    borderWidth: 0,
    borderRadius: 0,
    outline: 'none',
    fontSize: primitives['--sanity-font-text-2-font-size'],
    lineHeight: primitives['--sanity-font-text-2-line-height'],
    fontFamily: primitives['--sanity-font-family-sans'],
    fontWeight: primitives['--sanity-font-text-weight-regular'],
    margin: 0,
    display: 'block',
    minWidth: 1,
    maxWidth: '100%',
    boxSizing: 'border-box',
    paddingTop: `calc(${primitives['--sanity-space-2']} - ${primitives['--sanity-font-text-2-ascender']})`,
    paddingRight: primitives['--sanity-space-2'],
    paddingBottom: `calc(${primitives['--sanity-space-2']} - ${primitives['--sanity-font-text-2-descender']})`,
    paddingLeft: primitives['--sanity-space-2'],
    color: {
      'default': semantic['--sanity-color-input-default-enabled-fg'],
      ':disabled': semantic['--sanity-color-input-default-disabled-fg'],
    },
  },
  placeholder: {
    'position': 'absolute',
    'top': 0,
    'left': 0,
    'right': 0,
    'pointerEvents': 'none',
    '--card-fg-color': semantic['--sanity-color-input-default-enabled-placeholder'],
  },
  // This is needed to make textOverflow="ellipsis" work properly for the Text primitive
  tagBox: {
    maxWidth: '100%',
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
    className,
    disabled,
    onChange,
    onFocus,
    placeholder: placeholderProp,
    readOnly,
    style,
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
    const isTagElement = isHTMLElement(event.target) && event.target.closest('[data-ui="Tag"]')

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
    <Card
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
        enabled && focused && styles.rootFocused,
        !readOnly && styles.rootEnabled,
      ]}
    >
      {enabled && (
        <Box hidden={Boolean(inputValue || value.length)} padding={3} xstyle={styles.placeholder}>
          <Text truncate={1} as="div" trim={true}>
            {placeholderProp
              ? placeholderProp
              : t('inputs.tags.placeholder', {
                  context:
                    typeof window !== 'undefined' && 'ontouchstart' in window ? 'touch' : undefined,
                })}
          </Text>
        </Box>
      )}

      <div {...stylex.props(styles.content)}>
        {value.map((tag, tagIndex) => (
          <Box key={`tag-${tagIndex}`} xstyle={[styles.contentItem, styles.tagBox]}>
            <Tag
              enabled={enabled}
              index={tagIndex}
              muted={!enabled}
              onRemove={handleTagRemove}
              tag={tag}
            />
          </Box>
        ))}

        <div key="tag-input" {...stylex.props(styles.contentItem)}>
          <input
            {...restProps}
            {...sx(styles.input, className, style)}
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
    </Card>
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
    <Card data-ui="Tag" radius={2} tone="transparent">
      <Flex alignItems="center" gap={1}>
        <Box
          flexBasis="0%"
          flexGrow={1}
          paddingY={2}
          paddingLeft={2}
          paddingRight={enabled ? undefined : 2}
        >
          <Text muted={muted} truncate={1} as="div" trim={true}>
            {tag.value}
          </Text>
        </Box>
        {enabled && (
          <Button
            icon={CloseIcon}
            mode="bleed"
            onClick={handleRemoveClick}
            tooltipProps={{content: 'Remove'}}
          />
        )}
      </Flex>
    </Card>
  )
}
