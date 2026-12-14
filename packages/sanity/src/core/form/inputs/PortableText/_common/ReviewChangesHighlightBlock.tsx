import {clsx} from 'clsx'

import {left, leftFullscreen, root} from './ReviewChangesHighlightBlock.css'

export function ReviewChangesHighlightBlock(props: {$fullScreen: boolean}) {
  return <div className={clsx(root, props.$fullScreen ? leftFullscreen : left)} />
}
