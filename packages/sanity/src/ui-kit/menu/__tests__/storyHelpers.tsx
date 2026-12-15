import {type ReactNode} from 'react'

import {storyRow} from './storyHelpers.css'

/** A row of things, for stories that show a few states side by side */
export function Row(props: {children: ReactNode}) {
  return <div className={storyRow}>{props.children}</div>
}
