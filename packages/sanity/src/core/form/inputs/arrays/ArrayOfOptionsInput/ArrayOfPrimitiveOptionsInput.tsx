import {CheckboxInput} from '@astryxdesign/core/CheckboxInput'
import {HStack} from '@astryxdesign/core/HStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type ArraySchemaType} from '@sanity/types'
import {resolveTypeName} from '@sanity/util/content'
import * as stylex from '@stylexjs/stylex'
import startCase from 'lodash-es/startCase.js'
import {useMemo} from 'react'

import {ChangeIndicator} from '../../../../changeIndicators/ChangeIndicator'
import {set, unset} from '../../../patch/patch'
import {type ArrayOfPrimitivesInputProps} from '../../../types/inputProps'
import {IncompatibleItemType} from '../ArrayOfObjectsInput/List/IncompatibleItemType'

const styles = stylex.create({
  grid: (columns: number) => ({
    display: 'grid',
    gap: primitives['--sanity-space-2'],
    gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
  }),
})

function isPrimitiveOption(option: unknown): option is NormalizedPrimitiveOption {
  return Boolean(option && typeof option === 'object' && 'title' in option && 'value' in option)
}

function normalizeOptions(options: unknown[]) {
  return options.map((option) => {
    if (isPrimitiveOption(option)) {
      return {
        title: option.title || startCase(String(option.value)),
        value: option.value,
      }
    }
    return {
      title: startCase(String(option)),
      value: option as string | number | boolean,
    }
  })
}

interface NormalizedPrimitiveOption {
  title: string
  value: string | boolean | number
}

function getMemberTypeOfItem(schemaType: ArraySchemaType, option: NormalizedPrimitiveOption) {
  return schemaType.of.find((memberType) => memberType.name === resolveTypeName(option.value))
}

/**
 * Array of predefined primitive options input
 * Note: this input can only handle primitive values
 *
 *
 * @hidden
 * @beta
 */
export function ArrayOfPrimitiveOptionsInput(props: ArrayOfPrimitivesInputProps) {
  const {
    schemaType,
    onChange,
    value = [],
    readOnly,
    path,
    changed,
    onIndexFocus,
    elementProps,
  } = props

  const options = useMemo(
    () => normalizeOptions(schemaType.options?.list || []),
    [schemaType.options?.list],
  )

  const handleChange = (isChecked: boolean, changedValue: string | boolean | number) => {
    const nextValue = options
      .map((option) => option.value)
      .filter((optionValue) =>
        // note: sparse arrays are not supported here, so multiple options with same value will all be checked
        optionValue === changedValue ? isChecked : value.includes(optionValue),
      )

    onChange(nextValue.length > 0 ? set(nextValue) : unset())
  }

  const isGrid = schemaType.options?.layout === 'grid'

  return (
    <ChangeIndicator path={path} isChanged={changed} hasFocus={false}>
      <div
        // The field's focus ref lands here, and a div only takes `focus()` (and scrolls into
        // view) with a tabIndex. -1 keeps the checkboxes the only tab stops.
        tabIndex={-1}
        {...elementProps}
        {...stylex.props(styles.grid(isGrid ? Math.min(options.length, 4) : 1))}
      >
        {options.map((option, index) => {
          const optionType = getMemberTypeOfItem(schemaType, option)
          const checked = value.includes(option.value)

          const disabled = !optionType

          return (
            // oxlint-disable-next-line no-array-index-key
            <HStack key={index} align="center">
              <CheckboxInput
                isDisabled={disabled}
                value={checked}
                onChange={(nextChecked) => handleChange(nextChecked, option.value)}
                onFocus={() => onIndexFocus(index)}
                isReadOnly={readOnly}
                label={option.title}
              />

              {!optionType && (
                <IncompatibleItemType value={option} onFocus={() => onIndexFocus(index)} />
              )}
            </HStack>
          )
        })}
      </div>
    </ChangeIndicator>
  )
}
