import {Icon} from '@astryxdesign/core/Icon'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {SelectIcon} from '@sanity/icons/Select'
import * as stylex from '@stylexjs/stylex'
import {
  type ComponentType,
  type InputHTMLAttributes,
  type ReactNode,
  type RefAttributes,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'

const styles = stylex.create({
  root: {
    display: 'block',
    position: 'relative',
    width: '100%',
  },
  control: {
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
  paddingWithIcon: (index: number) => ({
    paddingLeft: `calc(var(--sanity-space-${index}) * 2 + 1.25rem - 1px)`,
  }),
  radius: (index: number) => ({
    borderRadius: `var(--sanity-radius-${index})`,
  }),
  resizeVertical: {resize: 'vertical'},
  select: {
    paddingRight: '2.25rem',
    textOverflow: 'ellipsis',
  },
  leadingIcon: (index: number) => ({
    alignItems: 'center',
    bottom: 0,
    color: 'var(--card-icon-color)',
    display: 'flex',
    left: `var(--sanity-space-${index})`,
    pointerEvents: 'none',
    position: 'absolute',
    top: 0,
  }),
  suffixPadding: (px: number) => ({
    paddingRight: px,
  }),
  suffix: {
    alignItems: 'center',
    bottom: 0,
    display: 'flex',
    position: 'absolute',
    right: 0,
    top: 0,
  },
  selectIcon: {
    color: 'var(--card-icon-color)',
    pointerEvents: 'none',
    position: 'absolute',
    right: 0,
    top: '50%',
    transform: 'translate(-0.5rem, -50%)',
  },
})

interface ControlProps {
  /** A message that marks the control invalid, as the native `setCustomValidity` does */
  customValidity?: string
  /** A theme text size index, 0 to 4 */
  fontSize?: number
  /** A theme space index */
  padding?: number
  /** A theme radius index */
  radius?: number
}

export interface VisionInputProps
  extends ControlProps, Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  /** An icon at the start of the input */
  icon?: ComponentType
  /** Content drawn inside the input, at its end */
  suffix?: ReactNode
}

/** A native text input in the studio's input colors */
export function VisionInput(props: VisionInputProps & RefAttributes<HTMLInputElement>) {
  const {
    ref,
    className,
    customValidity,
    disabled,
    fontSize = 2,
    icon: LeadingIcon,
    padding = 3,
    radius = 3,
    readOnly,
    style,
    suffix,
    ...rest
  } = props
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [suffixElement, setSuffixElement] = useState<HTMLElement | null>(null)
  const suffixWidth = useElementWidth(suffixElement)
  useImperativeHandle<HTMLInputElement | null, HTMLInputElement | null>(ref, () => inputRef.current)
  useEffect(() => {
    inputRef.current?.setCustomValidity(customValidity ?? '')
  }, [customValidity])

  const sx = stylex.props(
    styles.control,
    styles.focused,
    styles.fontSize(fontSize),
    styles.padding(padding),
    LeadingIcon && styles.paddingWithIcon(padding),
    styles.radius(radius),
    readOnly && styles.readOnly,
    customValidity ? styles.invalid : null,
    disabled && styles.disabled,
    suffix ? styles.suffixPadding(suffixWidth) : null,
  )

  return (
    <span data-ui="TextInput" {...stylex.props(styles.root)}>
      <input
        {...rest}
        aria-invalid={customValidity ? true : rest['aria-invalid']}
        className={[sx.className, className].filter(Boolean).join(' ')}
        disabled={disabled}
        readOnly={readOnly}
        ref={inputRef}
        style={{...sx.style, ...style}}
      />
      {LeadingIcon ? (
        <span {...stylex.props(styles.leadingIcon(padding))}>
          <Icon icon={LeadingIcon} size="sm" />
        </span>
      ) : null}
      {suffix ? (
        <span ref={setSuffixElement} {...stylex.props(styles.suffix)}>
          {suffix}
        </span>
      ) : null}
    </span>
  )
}

/** The width of an element, which follows it as it changes; `0` until it is measured */
function useElementWidth(element: HTMLElement | null): number {
  const [width, setWidth] = useState(0)
  useEffect(() => {
    if (!element) return undefined
    const observer = new ResizeObserver(([entry]) => setWidth(entry.borderBoxSize[0].inlineSize))
    observer.observe(element)
    return () => observer.disconnect()
  }, [element])
  return width
}

export interface VisionTextAreaProps
  extends ControlProps, TextareaHTMLAttributes<HTMLTextAreaElement> {}

/** A native text area in the studio's input colors */
export function VisionTextArea(props: VisionTextAreaProps & RefAttributes<HTMLTextAreaElement>) {
  const {
    ref,
    className,
    customValidity,
    disabled,
    fontSize = 2,
    padding = 3,
    radius = 3,
    readOnly,
    style,
    ...rest
  } = props
  const textAreaRef = useRef<HTMLTextAreaElement | null>(null)
  useImperativeHandle<HTMLTextAreaElement | null, HTMLTextAreaElement | null>(
    ref,
    () => textAreaRef.current,
  )
  useEffect(() => {
    textAreaRef.current?.setCustomValidity(customValidity ?? '')
  }, [customValidity])

  const sx = stylex.props(
    styles.control,
    styles.focused,
    styles.fontSize(fontSize),
    styles.padding(padding),
    styles.radius(radius),
    styles.resizeVertical,
    readOnly && styles.readOnly,
    customValidity ? styles.invalid : null,
    disabled && styles.disabled,
  )

  return (
    <span data-ui="TextArea" {...stylex.props(styles.root)}>
      <textarea
        {...rest}
        aria-invalid={customValidity ? true : rest['aria-invalid']}
        className={[sx.className, className].filter(Boolean).join(' ')}
        disabled={disabled}
        readOnly={readOnly}
        ref={textAreaRef}
        style={{...sx.style, ...style}}
      />
    </span>
  )
}

export interface VisionSelectProps extends ControlProps, SelectHTMLAttributes<HTMLSelectElement> {}

/** A native select in the studio's input colors */
export function VisionSelect(props: VisionSelectProps & RefAttributes<HTMLSelectElement>) {
  const {
    className,
    customValidity: _customValidity,
    fontSize = 2,
    padding = 3,
    radius = 3,
    style,
    ...rest
  } = props
  const sx = stylex.props(
    styles.control,
    styles.focused,
    styles.fontSize(fontSize),
    styles.padding(padding),
    styles.radius(radius),
    props.disabled && styles.disabled,
    styles.select,
  )

  return (
    <span data-ui="Select" {...stylex.props(styles.root)}>
      <select
        {...rest}
        className={[sx.className, className].filter(Boolean).join(' ')}
        style={{...sx.style, ...style}}
      />
      <span {...stylex.props(styles.selectIcon)}>
        <Icon icon={SelectIcon} size="sm" />
      </span>
    </span>
  )
}
