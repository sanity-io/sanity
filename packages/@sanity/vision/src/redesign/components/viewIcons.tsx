import {type SVGProps} from 'react'

/**
 * Nested rows under a trunk, for the Tree view. Drawn on the 25×25 grid and 1.2 stroke of
 * `@sanity/icons`, which has no tree icon.
 */
export function TreeViewIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      aria-hidden
      data-sanity-icon="tree-view"
      fill="none"
      height="1em"
      viewBox="0 0 25 25"
      width="1em"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M5.5 6.5H15.5M8.5 6.5V17.5M8.5 12.5H11.5M8.5 17.5H11.5M13.5 12.5H19.5M13.5 17.5H19.5"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth={1.2}
      />
    </svg>
  )
}

/**
 * Labelled input fields, for the Form view. Drawn on the 25×25 grid and 1.2 stroke of
 * `@sanity/icons`, which has no form icon.
 */
export function FormViewIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      aria-hidden
      data-sanity-icon="form-view"
      fill="none"
      height="1em"
      viewBox="0 0 25 25"
      width="1em"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M5.5 5.5H11.5M5.5 14H11.5M5.5 8H19.5V11H5.5V8ZM5.5 16.5H19.5V19.5H5.5V16.5Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth={1.2}
      />
    </svg>
  )
}
