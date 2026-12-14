import {Button} from '@astryxdesign/core/Button'
import {Card} from '@astryxdesign/core/Card'
import {CodeBlock} from '@astryxdesign/core/CodeBlock'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {createPreviewSecret} from '@sanity/preview-url-secret/create-secret'
import {useClient} from 'sanity'
import {IntentLink, RouteScope, StateLink, useRouter, useStateLink} from 'sanity/router'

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
    <VStack padding={8}>
      <VStack gap={5} align="start">
        <Button
          label="Create Secret"
          onClick={() => createPreviewSecret(client, 'test-studio', location.href)}
        />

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
          variant="ghost"
          label="A button navigating w/search param"
        />
        <a {...link}>A regular link</a>

        <Card padding={3} elevation="low">
          <RouteScope scope="some-plugin">
            <VStack gap={3}>
              <Text weight="semibold" as="div">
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
        </Card>
        <Card padding={3} elevation="low">
          <InspectRouterState />
        </Card>
      </VStack>
    </VStack>
  )
}

function InspectRouterState() {
  const {state} = useRouter()
  return (
    <VStack gap={3}>
      <Text weight="semibold" as="div">
        Decoded router state
      </Text>
      <CodeBlock code={JSON.stringify(state, null, 2)} language="json" size="sm" />
    </VStack>
  )
}
