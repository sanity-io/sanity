import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {Flex, VStack} from '../../../../../kit'
import {RatioBox} from '../ImageInput/ImagePreview.styled'

const styles = stylex.create({
  flexWrapper: {
    textOverflow: 'ellipsis',
  },
  leftSection: {
    position: 'relative',
    width: '60%',
  },
})

export function CardWrapper(props: ComponentProps<typeof RatioBox>) {
  return <RatioBox sizing="border" {...props} />
}

export function FlexWrapper(props: ComponentProps<typeof Flex>) {
  const {xstyle, ...rest} = props
  return <Flex overflow="clip" sizing="border" {...rest} xstyle={[styles.flexWrapper, xstyle]} />
}

export function LeftSection(props: ComponentProps<typeof VStack>) {
  const {xstyle, ...rest} = props
  return <VStack {...rest} xstyle={[styles.leftSection, xstyle]} />
}
