import {type ReactNode} from 'react'

/**
 * The 2:1 board every guide picture is drawn on (288 × 144, the imagery kit's safe area of 16
 * inside it). It scales to the width of the card. The 1.2 stroke and round joins are set here once.
 * Pictures are decorative: the card's text says what they show.
 *
 * @internal
 */
export function PictureFrame(props: {children: ReactNode}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 288 144"
      width="100%"
      fill="none"
      strokeWidth={1.2}
      strokeLinejoin="round"
      strokeLinecap="round"
      style={{display: 'block', height: 'auto'}}
      xmlns="http://www.w3.org/2000/svg"
    >
      {props.children}
    </svg>
  )
}
