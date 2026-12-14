import {TextArea as UITextArea, type TextAreaProps as UITextAreaProps} from '@sanity/ui'

import {useCustomValidity} from '../hooks/useCustomValidity'

/**
 * `@sanity/ui` 5's `TextArea` with `customValidity`. Its type size, radius and spacing are fixed:
 * the v4 `fontSize`, `padding`, `radius` and `border` props do not exist anymore.
 *
 * @internal
 */
export type TextAreaProps = UITextAreaProps & {
  /** Marks the text area as invalid with this message, and sets it as its custom validity. */
  customValidity?: string
}

/** @internal */
export function TextArea({customValidity, hasError, ref, ...props}: TextAreaProps) {
  const areaRef = useCustomValidity<HTMLTextAreaElement>(customValidity, ref)

  return <UITextArea {...props} hasError={hasError || Boolean(customValidity)} ref={areaRef} />
}
