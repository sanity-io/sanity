import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {IntentLink} from 'sanity/router'

export function MovieTitleInput(props) {
  return (
    <VStack gap={5}>
      <HStack>
        <IntentLink intent="approve" params={{foo: 'bar'}}>
          Approve
        </IntentLink>
      </HStack>

      {props.renderDefault(props)}
    </VStack>
  )
}
