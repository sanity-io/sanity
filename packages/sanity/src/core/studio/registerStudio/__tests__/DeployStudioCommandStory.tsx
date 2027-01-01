import {Card} from '@sanity/ui'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {DeployStudioCommand} from '../DeployStudioCommand'

const STUDIO_URL = 'https://cms.example.com/studio'

/**
 * Chromatic sentinel for the register-studio CLI command after the ui5 Flex
 * wrap: the copy button sits beside the command when there is room, and moves
 * below it in a narrow card so the whole command still shows. Fixture URL
 * (Storybook hosts differ in origin, so this cannot reuse the live dialog).
 */
export function DeployStudioCommandStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              wide
            </Text>
            <div style={{maxWidth: 720}}>
              <DeployStudioCommand studioUrl={STUDIO_URL} />
            </div>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              wrap
            </Text>
            <div style={{maxWidth: 240}}>
              <DeployStudioCommand studioUrl={STUDIO_URL} />
            </div>
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
