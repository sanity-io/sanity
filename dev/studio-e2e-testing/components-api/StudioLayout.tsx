import {VStack} from '@astryxdesign/core/VStack'
import {type LayoutProps} from 'sanity'

export function StudioLayout(props: LayoutProps & {testId: string}) {
  const {testId} = props

  return (
    <VStack data-testid={testId} height="100%" style={{overflow: 'hidden'}}>
      {props.renderDefault(props)}
    </VStack>
  )
}
