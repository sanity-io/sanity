import {createPreviewSecret} from '@sanity/preview-url-secret/create-secret'
import {useClient} from 'sanity'
import {IntentLink, RouteScope, StateLink, useRouter, useStateLink} from 'sanity/router'
import {Box, Code, Text, Flex, VStack} from '@sanity/ui'

import {Button} from '../../ui/Button'

export function RouterDebug() {
  const {navigate} = useRouter()

  const link = useStateLink({
    state: {
      section: 'abc',
      _searchParams: [['viewParam', 'from link']],
    },
  })

  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const client = useClient()

  return (
    <Box tone="default" padding={5}>
      <Flex>
        <VStack gap={4}>
          <Button onClick={() => createPreviewSecret(client, 'test-studio', location.href)}>
            Create Secret
          </Button>

          <StateLink state={{}}>Tool home</StateLink>
          <StateLink
            state={{
              section: 'abc',
              _searchParams: [
                ['someSearchParam', 'yes'],
                ['emojis', '🤩🤷🎉🫧'],
                ['🧭', '🔜'],
              ],
            }}
          >
            Go to section "abc", with search params
          </StateLink>

          <IntentLink
            intent="router-debug-please"
            params={{
              favorite: 'capybara',
            }}
          >
            Resolve intent
          </IntentLink>

          <IntentLink
            intent="edit"
            params={{
              id: 'grrm',
              type: 'author',
              mode: 'focus',
            }}
          >
            Open in focus mode
          </IntentLink>
          <Button
            onClick={() => {
              navigate({
                section: 'buttons',
                _searchParams: [['from-button', 'true']],
              })
            }}
            mode="ghost"
            text="A button navigating w/search param"
          />
          <a {...link}>A regular link</a>

          <Box tone="default" shadow={1} padding={3} radius={2}>
            <RouteScope scope="some-plugin">
              <VStack gap={3}>
                <Text weight="semibold" as="div" trim={true}>
                  A (scoped) plugin
                </Text>

                <StateLink
                  state={{
                    pluginParam: 'hello-from-plugin',
                    _searchParams: [['somePluginParam', 'hi!']],
                  }}
                >
                  Click to navigate to a plugin param
                </StateLink>
                <InspectRouterState />
              </VStack>
            </RouteScope>
          </Box>
          <Box tone="default" shadow={1} padding={3} radius={2}>
            <InspectRouterState />
          </Box>
        </VStack>
      </Flex>
    </Box>
  )
}

function InspectRouterState() {
  const {state} = useRouter()
  return (
    <VStack gap={3}>
      <Text weight="semibold" as="div" trim={true}>
        Decoded router state
      </Text>
      <Code language="json" size={1} trim>
        {JSON.stringify(state, null, 2)}
      </Code>
    </VStack>
  )
}
