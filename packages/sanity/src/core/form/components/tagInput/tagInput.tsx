import {CloseIcon} from '@sanity/icons/Close'
import {Text, Flex, Box} from '@sanity/ui'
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
import {isHTMLElement} from '../../../../ui-components/hooks/focus'
import {toneProps} from '../../../../ui-components/tones/tones'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../../i18n/localeNamespaces'
import {input, placeholder, root} from './tagInput.css'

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
    <Box
      className={root}
      data-disabled={disabled ? '' : undefined}
      data-focused={focused ? '' : undefined}
      data-read-only={readOnly ? '' : undefined}
      data-ui="TagInput"
      onPointerDown={handleRootPointerDown}
      overflow="auto"
      padding={1}
      ref={rootRef}
      tone="default"
    >
      {enabled && (
        <Box className={placeholder} hidden={Boolean(inputValue || value.length)} padding={3}>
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

      <div className="content">
        {value.map((tag, tagIndex) => (
          <Box key={`tag-${tagIndex}`}>
            <Tag
              enabled={enabled}
              index={tagIndex}
              muted={!enabled}
              onRemove={handleTagRemove}
              tag={tag}
            />
          </Box>
        ))}

        <div key="tag-input">
          <input
            {...restProps}
            className={input}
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
    </Box>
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
    <Box data-ui="Tag" radius={2} {...toneProps('transparent')}>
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
    </Box>
  )
}
