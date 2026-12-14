import * as stylex from '@stylexjs/stylex'

import {DiffFromTo} from '../../../diff/components/DiffFromTo'
import {DiffString} from '../../../diff/components/DiffString'
import {type DiffComponent, type StringDiff} from '../../../types'
import {StringPreview} from '../preview/StringPreview'

const styles = stylex.create({
  stringWrapper: {
    whiteSpace: 'pre-wrap',
    overflowWrap: 'break-word',
  },
})

export const StringFieldDiff: DiffComponent<StringDiff> = ({diff, schemaType}) => {
  const {options} = schemaType

  if (options?.list) {
    // When the string is considered to be an "enum", don't show individual
    // string segment changes, rather treat is as a "from -> to" diff
    return <DiffFromTo diff={diff} previewComponent={StringPreview} schemaType={schemaType} />
  }

  return (
    <div {...stylex.props(styles.stringWrapper)}>
      <DiffString diff={diff} />
    </div>
  )
}
