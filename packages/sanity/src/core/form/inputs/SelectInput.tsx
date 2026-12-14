import {ResetIcon} from '@sanity/icons/Reset'
import {isTitledListValue, type TitledListValue} from '@sanity/types'
import {Radio, Select, Text, Box, Flex, type TextProps} from '@sanity/ui'
import capitalize from 'lodash-es/capitalize.js'
import {
  type ChangeEvent,
  type ComponentProps,
  type FocusEvent,
  useCallback,
  useId,
  useMemo,
  type RefAttributes,
} from 'react'

import {Button} from '../../../ui-components/button/Button'
import {useCustomValidity} from '../../../ui-components/hooks/useCustomValidity'
import {type CardTone, toneProps} from '../../../ui-components/tones/tones'
import {ChangeIndicator} from '../../changeIndicators/ChangeIndicator'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {set, unset} from '../patch/patch'
import {PatchEvent} from '../patch/PatchEvent'
import {type StringInputProps} from '../types/inputProps'

function toSelectItem(
  option: TitledListValue<string | number> | string | number,
): TitledListValue<string | number> {
  return isTitledListValue(option) ? option : {title: capitalize(`${option}`), value: option}
}

const EMPTY_ITEM = {title: '', value: undefined}

/**
 * @hidden
 * @beta
 */
export function SelectInput(props: StringInputProps) {
  const {
    value,
    readOnly,
    validation,
    validationError,
    schemaType,
    onChange,
    path,
    changed,
    focused,
    elementProps,
  } = props

  const hasErrors = validation?.some((v) => v.level === 'error')
  const tone: CardTone | undefined = hasErrors ? 'critical' : undefined
  const items = useMemo(
    () => (schemaType.options?.list || []).map(toSelectItem),
    [schemaType.options],
  )
  const currentItem = items.find((item) => item.value === value)
  const isRadio = schemaType.options && schemaType.options.layout === 'radio'

  const itemFromOptionValue = useCallback(
    (optionValue: any) => {
      const index = Number(optionValue)

      return items[index]
    },
    [items],
  )

  const optionValueFromItem = useCallback(
    (item: any) => {
      return String(items.indexOf(item))
    },
    [items],
  )

  const inputId = useId()

  const handleChange = useCallback(
    (nextItem: TitledListValue<string | number> | null) => {
      onChange(
        PatchEvent.from(typeof nextItem?.value === 'undefined' ? unset() : set(nextItem.value)),
      )
    },
    [onChange],
  )

  const handleSelectChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      const nextItem = itemFromOptionValue(event.currentTarget.value)

      if (!nextItem) {
        handleChange(EMPTY_ITEM)
        return
      }

      handleChange(nextItem)
    },
    [handleChange, itemFromOptionValue],
  )

  const content = isRadio ? (
    <RadioSelect
      {...elementProps}
      value={currentItem}
      inputId={inputId}
      items={items}
      direction={schemaType.options?.direction || 'vertical'}
      onChange={handleChange}
      readOnly={readOnly}
      tone={tone}
      customValidity={validationError}
    />
  ) : (
    // The wrapper holds the anchor name, as the select sets its own
    <Box radius={2} style={elementProps.style} {...toneProps(tone ?? 'default')}>
      <ValidatedSelect
        {...elementProps}
        style={undefined}
        customValidity={validationError}
        value={optionValueFromItem(currentItem)}
        readOnly={readOnly}
        onChange={handleSelectChange}
      >
        {[EMPTY_ITEM, ...items].map((item, i) => (
          <option key={`${i - 1}`} value={i - 1}>
            {item.title}
          </option>
        ))}
      </ValidatedSelect>
    </Box>
  )
  return (
    <ChangeIndicator path={path} isChanged={changed} hasFocus={!!focused}>
      {content}
    </ChangeIndicator>
  )
}

function ValidatedSelect({
  customValidity,
  readOnly,
  ref,
  ...props
}: Omit<ComponentProps<typeof Select>, 'hasError'> & {
  customValidity?: string
  readOnly?: boolean
}) {
  const selectRef = useCustomValidity(customValidity, ref)

  return (
    <Select
      {...props}
      disabled={props.disabled || readOnly}
      hasError={Boolean(customValidity)}
      ref={selectRef}
    />
  )
}

function RadioSelect(
  props: {
    items: TitledListValue<string | number>[]
    value?: TitledListValue<string | number>
    direction: 'horizontal' | 'vertical'
    readOnly?: boolean
    onChange: (value: TitledListValue<string | number> | null) => void
    onFocus: (event: FocusEvent<HTMLElement>) => void
    customValidity?: string
    inputId?: string
    tone?: CardTone
  } & RefAttributes<HTMLInputElement>,
) {
  const {ref, items, value, onChange, onFocus, readOnly, customValidity, direction, inputId, tone} =
    props
  const {t} = useTranslation()

  const handleClear = useCallback(() => {
    onChange(null)
  }, [onChange])

  const isHorizontal = direction === 'horizontal'
  const showClearButton = !readOnly && value

  return (
    <Box border paddingY={2} paddingX={3} radius={2} {...toneProps(tone ?? 'default')}>
      <Flex
        alignItems={isHorizontal ? 'center' : 'flex-end'}
        gap={3}
        justifyContent="space-between"
      >
        <Flex
          gap={3}
          role="group"
          paddingY={1}
          flexDirection={isHorizontal ? 'row' : 'column'}
          flexWrap={isHorizontal ? 'wrap' : undefined}
        >
          {items.map((item, index) => (
            <RadioSelectItem
              // oxlint-disable-next-line no-array-index-key
              key={index}
              customValidity={customValidity}
              inputId={inputId}
              item={item}
              onChange={onChange}
              onFocus={onFocus}
              readOnly={readOnly}
              ref={index === 0 ? ref : null}
              value={value}
              tone={tone as TextProps['tone']}
            />
          ))}
        </Flex>
        {showClearButton && (
          <Button
            icon={ResetIcon}
            onClick={handleClear}
            tooltipProps={{content: t('inputs.select.action.clear')}}
            mode="bleed"
          />
        )}
      </Flex>
    </Box>
  )
}

function RadioSelectItem(
  props: {
    customValidity?: string
    inputId?: string
    item: TitledListValue<string | number>
    onChange: (value: TitledListValue<string | number> | null) => void
    onFocus: (event: FocusEvent<HTMLElement>) => void
    readOnly?: boolean
    value?: TitledListValue<string | number>
    tone?: TextProps['tone']
  } & RefAttributes<HTMLInputElement>,
) {
  const {ref, customValidity, inputId, item, onChange, onFocus, readOnly, value, tone} = props

  const handleChange = useCallback(() => {
    onChange(item)
  }, [item, onChange])
  const checked = value === item
  const radioRef = useCustomValidity(customValidity, ref)
  return (
    <Flex as="label" alignItems="center">
      <Radio
        ref={radioRef}
        checked={checked}
        disabled={readOnly}
        onChange={handleChange}
        onFocus={onFocus}
        readOnly={readOnly}
        name={inputId}
      />

      <Box marginLeft={2}>
        <Text size={1} weight={checked ? 'medium' : 'regular'} as="div" trim={true} tone={tone}>
          {item.title}
        </Text>
      </Box>
    </Flex>
  )
}
