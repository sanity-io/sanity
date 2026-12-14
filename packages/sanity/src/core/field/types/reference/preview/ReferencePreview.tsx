import {type Reference} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'

import {Box} from '../../../../../kit'
import {Preview} from '../../../../preview/components/Preview'
import {type FieldPreviewComponent} from '../../../preview/types'

const styles = stylex.create({
  referenceWrapper: {
    overflowWrap: 'break-word',
  },
})

export const ReferencePreview: FieldPreviewComponent<Reference> = ({value, schemaType}) => (
  <Box className={stylex.props(styles.referenceWrapper).className} padding={2}>
    <Preview schemaType={schemaType} value={value} layout="default" />
  </Box>
)
