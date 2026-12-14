import {StudioInput, type StudioInputProps} from '../StudioInput'

/** A native time input, in the studio's input colours. */
export function TimeInput(props: Omit<StudioInputProps, 'type'>) {
  // The line height of a time input is one line of its text, so the segments are not spaced out
  return <StudioInput {...props} style={{lineHeight: 1, ...props.style}} type="time" />
}
