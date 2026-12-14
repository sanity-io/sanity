import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {clsx} from 'clsx'
import {type HTMLProps, useImperativeHandle, useRef} from 'react'

import {shapeDefs} from '../../props'
import {ControlText} from '../internal/ControlText'
import {inputFontSize, inputGap, inputPadding} from '../internal/inputMetrics.css'
import {resolveControlProps} from '../internal/resolveControlProps'
import {useCustomValidity} from '../internal/useCustomValidity'
import {type ControlRadius, type ControlScale} from '../types'
import {select, selectIconBox, selectRoot} from './Select.css'

/** @public */
export interface SelectOwnProps {
  /** Sets the constraint validation message: a non-empty value marks the select invalid */
  customValidity?: string
  fontSize?: ControlScale
  gap?: ControlScale
  padding?: ControlScale
  radius?: ControlRadius
}

/** @public */
export type SelectProps = SelectOwnProps & Omit<HTMLProps<HTMLSelectElement>, 'as'>

/**
 * A native `<select>` with a chevron. The API of `@sanity/ui` v4 `Select`. All other props go to
 * the `<select>`, `ref` is the select.
 *
 * @public
 */
export function Select(props: SelectProps) {
  const {
    children,
    customValidity,
    disabled,
    fontSize = 2,
    gap = 3,
    padding = 3,
    radius = 2,
    readOnly,
    ref: forwardedRef,
    ...restProps
  } = props
  const ref = useRef<HTMLSelectElement>(null)
  useImperativeHandle(forwardedRef, () => ref.current as HTMLSelectElement, [])
  useCustomValidity(ref, customValidity)

  const metrics = resolveControlProps(
    {fontSize, padding, gap},
    {fontSize: inputFontSize, padding: inputPadding, gap: inputGap},
  )
  const shape = resolveControlProps({radius}, shapeDefs)

  return (
    <div data-ui="Select" className={clsx(selectRoot, metrics.className)}>
      <select
        data-read-only={!disabled && readOnly ? '' : undefined}
        data-ui="Select"
        {...restProps}
        className={clsx(select, metrics.className, shape.className, restProps.className)}
        disabled={disabled || readOnly}
        ref={ref}
      >
        {children}
      </select>
      <span className={selectIconBox}>
        <ControlText size={fontSize}>
          <ChevronDownIcon />
        </ControlText>
      </span>
    </div>
  )
}
