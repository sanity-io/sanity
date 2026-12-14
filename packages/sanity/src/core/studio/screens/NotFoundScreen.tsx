import {Button} from '../../../ui-components/button/Button'
/* oxlint-disable i18next/no-literal-string,@sanity/i18n/no-attribute-string-literals */
import {Card, Flex, Heading, Inline, VStack} from '../../../ui-kit'

export function NotFoundScreen(props: {onNavigateToDefaultWorkspace: () => void}) {
  return (
    <Card height="fill" sizing="border" tone="caution" display="flex">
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
          <Inline>
            <Button
              text="Go to default workspace"
              onClick={props.onNavigateToDefaultWorkspace}
              mode="ghost"
            />
          </Inline>
        </VStack>
      </Flex>
    </Card>
  )
}
