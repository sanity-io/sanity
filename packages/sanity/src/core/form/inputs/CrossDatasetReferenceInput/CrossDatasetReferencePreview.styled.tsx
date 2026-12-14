import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {Flex} from '../../../../ui-kit'
import {previewFlex} from './CrossDatasetReferencePreview.css'

export function StyledPreviewFlex(props: ComponentProps<typeof Flex>) {
  const {className, ...rest} = props

  return <Flex {...rest} className={clsx(previewFlex, className)} />
}
