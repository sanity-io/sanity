import {clsx} from 'clsx'
import {type ComponentProps} from 'react'
import {Flex, type FlexProps, VStack, type VStackProps} from 'ui5'

import {RatioBox} from '../ImageInput/ImagePreview.styled'
import {cardWrapper, flexWrapper, leftSection} from './UploadProgress.css'

export function CardWrapper(props: ComponentProps<typeof RatioBox>) {
  const {className, ...rest} = props
  return <RatioBox {...rest} className={clsx(cardWrapper, className)} />
}

export function FlexWrapper(props: FlexProps) {
  const {className, ...rest} = props
  return <Flex {...rest} className={clsx(flexWrapper, className)} />
}

export function LeftSection(props: VStackProps) {
  const {className, ...rest} = props
  return <VStack {...rest} className={clsx(leftSection, className)} />
}
