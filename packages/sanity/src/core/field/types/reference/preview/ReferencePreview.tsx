import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type Reference} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'

import {Preview} from '../../../../preview/components/Preview'
import {type FieldPreviewComponent} from '../../../preview/types'

const styles = stylex.create({
  root: {
    overflowWrap: 'break-word',
    padding: primitives['--sanity-space-2'],
  },
})

export const ReferencePreview: FieldPreviewComponent<Reference> = ({value, schemaType}) => (
  <div {...stylex.props(styles.root)}>
    <Preview schemaType={schemaType} value={value} layout="default" />
  </div>
)
