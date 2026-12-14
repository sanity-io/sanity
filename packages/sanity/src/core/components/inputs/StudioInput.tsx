import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {clsx} from 'clsx'
import {
  type InputHTMLAttributes,
  type ReactNode,
  type RefAttributes,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'

import {useElementSize} from '../../astryx/hooks/useElementSize'

/** @internal */
export const styles = stylex.create({
  root: {
    display: 'block',
    position: 'relative',
    width: '100%',
  },
  input: {
    'appearance': 'none',
    'backgroundColor': {
      'default': semantic['--sanity-color-input-default-enabled-bg'],
      ':hover': semantic['--sanity-color-input-default-hovered-bg'],
    },
    'borderColor': {
      'default': semantic['--sanity-color-input-default-enabled-border'],
      ':hover': semantic['--sanity-color-input-default-hovered-border'],
      ':focus-visible': semantic['--sanity-color-focus-ring'],
    },
    'borderStyle': 'solid',
    'borderWidth': 1,
    'boxSizing': 'border-box',
    'color': semantic['--sanity-color-input-default-enabled-fg'],
    'display': 'block',
    'fontFamily': primitives['--sanity-font-family-sans'],
    'margin': 0,
    'outline': 'none',
    'width': '100%',
    '::placeholder': {
      color: semantic['--sanity-color-input-default-enabled-placeholder'],
    },
  },
  focused: {
    boxShadow: {
      'default': null,
      ':focus-visible': `inset 0 0 0 ${semantic['--sanity-focus-ring-width']} ${semantic['--sanity-color-focus-ring']}`,
    },
  },
  readOnly: {
    backgroundColor: semantic['--sanity-color-input-default-read-only-bg'],
    borderColor: semantic['--sanity-color-input-default-read-only-border'],
    color: semantic['--sanity-color-input-default-read-only-fg'],
  },
  invalid: {
    backgroundColor: semantic['--sanity-color-input-invalid-enabled-bg'],
    borderColor: semantic['--sanity-color-input-invalid-enabled-border'],
    color: semantic['--sanity-color-input-invalid-enabled-fg'],
  },
  disabled: {
    backgroundColor: semantic['--sanity-color-input-default-disabled-bg'],
    borderColor: semantic['--sanity-color-input-default-disabled-border'],
    color: semantic['--sanity-color-input-default-disabled-fg'],
  },
  fontSize: (index: number) => ({
    fontSize: `var(--sanity-font-text-${index}-font-size)`,
    lineHeight: `var(--sanity-font-text-${index}-line-height)`,
  }),
  // The border takes 1px of the space the padding stands for
  padding: (index: number) => ({
    padding: `calc(var(--sanity-space-${index}) - 1px)`,
  }),
  radius: (index: number) => ({
    borderRadius: `var(--sanity-radius-${index})`,
  }),
  suffixPadding: (px: number) => ({
    paddingRight: px,
  }),
  prefixPadding: (px: number) => ({
    paddingLeft: px,
  }),
  prefix: {
    alignItems: 'center',
    bottom: 0,
    display: 'flex',
    left: 0,
    position: 'absolute',
    top: 0,
  },
  suffix: {
    alignItems: 'center',
    bottom: 0,
    display: 'flex',
    position: 'absolute',
    right: 0,
    top: 0,
  },
})

/** @internal */
export interface StudioInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  /** A message that marks the input invalid, as the native `setCustomValidity` does. */
  customValidity?: string
  /** A theme text size index (0 to 4). */
  fontSize?: number
  /** A theme space index. */
  padding?: number
  /** A theme radius index. */
  radius?: number
  /** Content drawn inside the input, at its start. */
  prefix?: ReactNode
  /** Content drawn inside the input, at its end. */
  suffix?: ReactNode
}

/**
 * A native text input in the studio's input colours, for the date and time inputs, which need the
 * native `type`, the change event and a `suffix` that the Astryx `TextInput` does not offer.
 *
 * @internal
 */
export function StudioInput(props: StudioInputProps & RefAttributes<HTMLInputElement>) {
  const {
    ref,
    className,
    customValidity,
    disabled,
    fontSize = 2,
    padding = 3,
    radius = 3,
    prefix,
    readOnly,
    suffix,
    style,
    ...rest
  } = props
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [suffixElement, setSuffixElement] = useState<HTMLElement | null>(null)
  const suffixSize = useElementSize(suffixElement)
  const [prefixElement, setPrefixElement] = useState<HTMLElement | null>(null)
  const prefixSize = useElementSize(prefixElement)

  useImperativeHandle<HTMLInputElement | null, HTMLInputElement | null>(ref, () => inputRef.current)

  useEffect(() => {
    inputRef.current?.setCustomValidity(customValidity ?? '')
  }, [customValidity])

  const {className: inputClassName, style: inputStyle} = stylex.props(
    styles.input,
    styles.focused,
    styles.fontSize(fontSize),
    styles.padding(padding),
    styles.radius(radius),
    readOnly && styles.readOnly,
    customValidity ? styles.invalid : null,
    disabled && styles.disabled,
    suffix ? styles.suffixPadding(suffixSize?.border.width ?? 0) : null,
    prefix ? styles.prefixPadding(prefixSize?.border.width ?? 0) : null,
  )

  return (
    <span data-ui="TextInput" {...stylex.props(styles.root)}>
      {prefix ? (
        <span ref={setPrefixElement} {...stylex.props(styles.prefix)}>
          {prefix}
        </span>
      ) : null}
      <input
        {...rest}
        aria-invalid={customValidity ? true : rest['aria-invalid']}
        className={clsx(inputClassName, className)}
        disabled={disabled}
        readOnly={readOnly}
        ref={inputRef}
        style={{...inputStyle, ...style}}
      />
      {suffix ? (
        <span ref={setSuffixElement} {...stylex.props(styles.suffix)}>
          {suffix}
        </span>
      ) : null}
    </span>
  )
}
