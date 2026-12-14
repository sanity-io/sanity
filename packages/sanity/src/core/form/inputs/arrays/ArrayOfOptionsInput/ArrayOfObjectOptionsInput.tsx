import {CheckboxInput} from '@astryxdesign/core/CheckboxInput'
import {HStack} from '@astryxdesign/core/HStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type ArraySchemaType, isKeyedObject} from '@sanity/types'
import {resolveTypeName} from '@sanity/util/content'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useMemo} from 'react'

import {StudioCard} from '../../../../astryx'
import {ChangeIndicator} from '../../../../changeIndicators/ChangeIndicator'
import {IncompatibleItemType} from '../../../members/array/IncompatibleItemType'
import {set, unset} from '../../../patch/patch'
import {type ArrayOfObjectsInputProps} from '../../../types/inputProps'

const styles = stylex.create({
  grid: (columns: number) => ({
    display: 'grid',
    gap: primitives['--sanity-space-2'],
    gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
  }),
  preview: {
    flexBasis: '0%',
    flexGrow: 1,
    marginInlineStart: primitives['--sanity-space-2'],
    minWidth: 0,
  },
})

function isEqual(item: any, otherItem: any): boolean {
  if (item === otherItem) {
    return true
  }
  if (typeof item !== typeof otherItem) {
    return false
  }
  if (typeof item !== 'object' && !Array.isArray(item)) {
    return item === otherItem
  }
  if (item._key && item._key === otherItem._key) {
    return true
  }
  if (Array.isArray(item)) {
    if (!item.length !== otherItem.length) {
      return false
    }
    return item.every((it, i) => isEqual(item[i], otherItem[i]))
  }
  const keys = Object.keys(item)
  const otherKeys = Object.keys(item)
  if (keys.length !== otherKeys.length) {
    return false
  }
  return keys.every((keyName) => isEqual(item[keyName], otherItem[keyName]))
}

function inArray(array: unknown[], candidate: unknown) {
  return array ? array.some((item) => isEqual(item, candidate)) : false
}

function getMemberTypeOfItem(schemaType: ArraySchemaType, item: unknown) {
  return schemaType.of.find((memberType) => memberType.name === resolveTypeName(item))
}

const EMPTY_ARRAY: unknown[] = []

/** The accessible name of an option's checkbox: its title when it has one, otherwise its key. */
function getOptionLabel(option: ObjectOption): string {
  const title = 'title' in option ? option.title : undefined
  return typeof title === 'string' && title ? title : (option._key ?? '')
}

interface ObjectOption {
  _key?: string
}

/**
 * @hidden
 * Array of predefined object options input
 * Note: this input can handle only object values
 *
 *
 * @hidden
 * @beta
 */
export function ArrayOfObjectOptionsInput(props: ArrayOfObjectsInputProps) {
  const {
    renderPreview,
    schemaType,
    onChange,
    onPathFocus,
    value = [],
    readOnly,
    elementProps,
    path,
    changed,
  } = props

  const options = useMemo(
    () =>
      ((schemaType.options?.list || EMPTY_ARRAY) as ObjectOption[]).map((option, index) =>
        isKeyedObject(option) ? option : {...option, _key: `auto-generated-${index}`},
      ),
    [schemaType.options],
  )

  const handleChange = useCallback(
    (isChecked: boolean, changedOption: ObjectOption) => {
      if (!isChecked && isKeyedObject(changedOption)) {
        // This is an optimization that only works if list items are _keyed
        onChange(unset([{_key: changedOption._key}]))
        return
      }

      const nextValue = options.filter((option) =>
        isEqual(changedOption, option) ? isChecked : inArray(value, option),
      )

      onChange(nextValue.length > 0 ? set(nextValue) : unset())
    },
    [onChange, options, value],
  )

  const handleItemFocus = useCallback(
    (index: number) => {
      onPathFocus([index])
    },
    [onPathFocus],
  )

  const isGrid = schemaType.options?.layout === 'grid'

  return (
    <ChangeIndicator path={path} isChanged={changed} hasFocus={false}>
      <div
        tabIndex={0}
        {...elementProps}
        {...stylex.props(styles.grid(isGrid ? Math.min(options.length, 4) : 1))}
      >
        {options.map((option, index) => {
          const optionType = getMemberTypeOfItem(schemaType, option)
          const checked = inArray(value, option)
          const disabled = !optionType

          return (
            // oxlint-disable-next-line no-array-index-key
            <HStack key={index} align="center">
              <CheckboxInput
                isDisabled={disabled}
                value={checked}
                onChange={(nextChecked) => handleChange(nextChecked, option)}
                onFocus={() => handleItemFocus(index)}
                isReadOnly={readOnly}
                isLabelHidden
                label={getOptionLabel(option)}
              />
              <div {...stylex.props(styles.preview)}>
                {optionType ? (
                  renderPreview({
                    layout: 'default',
                    schemaType: optionType,
                    value: option,
                  })
                ) : (
                  <StudioCard tone="caution" radius={2}>
                    <IncompatibleItemType value={option} onFocus={() => handleItemFocus(index)} />
                  </StudioCard>
                )}
              </div>
            </HStack>
          )
        })}
      </div>
    </ChangeIndicator>
  )
}
