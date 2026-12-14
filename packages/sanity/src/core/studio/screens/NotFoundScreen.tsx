/* oxlint-disable i18next/no-literal-string,@sanity/i18n/no-attribute-string-literals */
import {Heading, VStack, Flex} from '@sanity/ui'

import {Button} from '../../../ui-components/button/Button'

export function NotFoundScreen(props: {onNavigateToDefaultWorkspace: () => void}) {
  return (
    <Flex height="100%" tone="caution">
      <Flex
        flexDirection="row"
        justifyContent="center"
        flexBasis="0%"
        flexGrow={1}
        alignItems="center"
      >
        <VStack gap={4}>
          <Heading as="h1" trim>
            Workspace not found
          </Heading>
          <Flex flexWrap="wrap" alignItems="center">
            <Button
              text="Go to default workspace"
              onClick={props.onNavigateToDefaultWorkspace}
              mode="ghost"
            />
          </Flex>
        </VStack>
      </Flex>
    </Flex>
  )
}
