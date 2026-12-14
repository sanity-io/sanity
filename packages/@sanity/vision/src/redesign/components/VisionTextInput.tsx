import {
  type ComponentProps,
  type ElementType,
  isValidElement,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useRef,
} from 'react'
import {Icon, TextInput} from '@sanity/ui'

import {cx} from '../util/cx'
import * as styles from './VisionTextInput.module.css'

type TextInputProps = ComponentProps<typeof TextInput>

export interface VisionTextInputProps extends Omit<TextInputProps, 'ref'> {
  /** Leads the input */
  icon?: ElementType | ReactNode
  /** Ends the input, inside its border */
  suffix?: ReactNode
  /** Marks the input as invalid with this message, and sets it as the input's custom validity */
  customValidity?: string
  ref?: Ref<HTMLInputElement>
}

function renderIcon(icon: ElementType | ReactNode) {
  if (isValidElement(icon)) return <Icon icon={icon as never} size={1} />
  if (typeof icon === 'function' || (typeof icon === 'object' && icon !== null)) {
    return <Icon icon={icon as ElementType as never} size={1} />
  }
  return null
}

/**
 * `@sanity/ui` 5's text input with an `icon` before the text, a `suffix` at its end (a button,
 * say) and a `customValidity` message, which it reports as the input's validity
 */
export function VisionTextInput(props: VisionTextInputProps) {
  const {className, customValidity, hasError, icon, ref, suffix, ...rest} = props
  const inputRef = useRef<HTMLInputElement | null>(null)
  const iconNode = icon ? renderIcon(icon) : null

  const setInput = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )

  useEffect(() => {
    inputRef.current?.setCustomValidity(customValidity ?? '')
  }, [customValidity])

  return (
    <span className={styles.field}>
      {iconNode && <span className={styles.iconSlot}>{iconNode}</span>}
      <TextInput
        {...rest}
        className={cx(styles.input, className)}
        data-has-icon={iconNode ? '' : undefined}
        data-has-suffix={suffix ? '' : undefined}
        hasError={hasError || Boolean(customValidity)}
        ref={setInput}
      />
      {suffix && <span className={styles.suffixSlot}>{suffix}</span>}
    </span>
  )
}
