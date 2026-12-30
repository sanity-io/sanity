import {Stack} from '@sanity/ui'
import {type StringInputProps, useFormValue} from 'sanity'

import {ReviewButton} from './ReviewButton'

export const ReviewerInput = (props: StringInputProps) => {
  const documentId = useFormValue(['_id'])

  return (
    <Stack gap={3}>
      {props.renderDefault(props)}
      {typeof documentId === 'string' ? <ReviewButton documentId={documentId} /> : null}
    </Stack>
  )
}
