import {VStack} from '@astryxdesign/core/VStack'
import {type ReactNode} from 'react'

import {Preview} from '../../../preview/components/Preview'
import {type FieldPreviewComponent} from '../../preview/types'
import {type Diff, type DiffComponent} from '../../types'
import {DiffFromTo} from './DiffFromTo'

const FallbackPreview: FieldPreviewComponent<ReactNode> = ({value, schemaType}) => {
  return (
    <VStack padding={2}>
      <Preview schemaType={schemaType} value={value as any} layout="default" />
    </VStack>
  )
}

/** @internal */
export const FallbackDiff: DiffComponent<Diff<unknown, Record<string, unknown>>> = (props) => {
  const {diff, schemaType} = props

  return (
    <DiffFromTo
      diff={diff}
      schemaType={schemaType}
      previewComponent={FallbackPreview}
      layout="grid"
    />
  )
}
