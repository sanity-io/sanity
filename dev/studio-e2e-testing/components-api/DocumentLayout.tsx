import {VStack} from '@astryxdesign/core/VStack'
import {type DocumentLayoutProps} from 'sanity'

export function DocumentLayout(props: DocumentLayoutProps & {testId: string}) {
  const {testId} = props

  if (props.documentType !== 'formComponentsApi') {
    return props.renderDefault(props)
  }

  return (
    <VStack data-testid={testId} height="100%" style={{flex: '1 1 0%', overflow: 'hidden'}}>
      {props.renderDefault(props)}
    </VStack>
  )
}
