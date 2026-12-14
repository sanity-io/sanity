import {highlightBlock, highlightBlockFullScreen} from './ReviewChangesHighlightBlock.css'

export function ReviewChangesHighlightBlock(props: {fullScreen: boolean}) {
  return <div className={props.fullScreen ? highlightBlockFullScreen : highlightBlock} />
}
