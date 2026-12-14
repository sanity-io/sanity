import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ResetIcon} from '@sanity/icons/Reset'
import {isTitledListValue, type TitledListValue} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import capitalize from 'lodash-es/capitalize.js'
import {
  type ChangeEvent,
  type FocusEvent,
  useCallback,
  useId,
  useMemo,
  type RefAttributes,
} from 'react'

import {Button} from '../../../ui-components/button/Button'
import {StudioCard} from '../../astryx'
import {ChangeIndicator} from '../../changeIndicators/ChangeIndicator'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {set, unset} from '../patch/patch'
import {PatchEvent} from '../patch/PatchEvent'
import {type StringInputProps} from '../types/inputProps'
import {NativeRadio, NativeSelect} from './common/nativeControls'

type SelectTone = 'critical' | undefined

const styles = stylex.create({
  radioRow: {
    display: 'flex',
    gap: primitives['--sanity-space-3'],
    justifyContent: 'space-between',
  },
  radioRowHorizontal: {
    alignItems: 'center',
  },
  radioRowVertical: {
    alignItems: 'flex-end',
  },
  group: {
    display: 'flex',
    gap: primitives['--sanity-space-3'],
    paddingBlock: primitives['--sanity-space-1'],
  },
  groupHorizontal: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  groupVertical: {
    flexDirection: 'column',
  },
  item: {
    alignItems: 'center',
    display: 'flex',
  },
  itemTitle: {
    marginLeft: primitives['--sanity-space-2'],
  },
})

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
  const tone: SelectTone = hasErrors ? 'critical' : undefined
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
    <StudioCard tone={tone} radius={2}>
      <NativeSelect
        {...elementProps}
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
      </NativeSelect>
    </StudioCard>
  )
  return (
    <ChangeIndicator path={path} isChanged={changed} hasFocus={!!focused}>
      {content}
    </ChangeIndicator>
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
    tone?: SelectTone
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
    <StudioCard border paddingY={2} paddingX={3} radius={2} tone={tone}>
      <div
        {...stylex.props(
          styles.radioRow,
          isHorizontal ? styles.radioRowHorizontal : styles.radioRowVertical,
        )}
      >
        <div
          {...stylex.props(
            styles.group,
            isHorizontal ? styles.groupHorizontal : styles.groupVertical,
          )}
          role="group"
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
            />
          ))}
        </div>
        {showClearButton && (
          <Button
            icon={ResetIcon}
            onClick={handleClear}
            tooltipProps={{content: t('inputs.select.action.clear')}}
            mode="bleed"
          />
        )}
      </div>
    </StudioCard>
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
  } & RefAttributes<HTMLInputElement>,
) {
  const {ref, customValidity, inputId, item, onChange, onFocus, readOnly, value} = props

  const handleChange = useCallback(() => {
    onChange(item)
  }, [item, onChange])
  const checked = value === item
  return (
    <label {...stylex.props(styles.item)}>
      <NativeRadio
        ref={ref}
        checked={checked}
        onChange={handleChange}
        onFocus={onFocus}
        readOnly={readOnly}
        customValidity={customValidity}
        name={inputId}
      />

      <div {...stylex.props(styles.itemTitle)}>
        <Text
          type="supporting"
          color="inherit"
          weight={checked ? 'medium' : 'normal'}
          display="block"
          hasCapsize
        >
          {item.title}
        </Text>
      </div>
    </label>
  )
}
