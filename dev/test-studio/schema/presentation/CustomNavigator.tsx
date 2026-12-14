import {AddDocumentIcon} from '@sanity/icons/AddDocument'
import {useActiveWorkspace} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver'
import {usePresentationNavigate, usePresentationParams} from 'sanity/presentation'
import {useIntentLink} from 'sanity/router'
import {Box, Flex, Text, VStack} from '@sanity/ui'

import {Button} from '../../ui/Button'
import {SelectableRow} from '../../ui/SelectableRow'

export function CustomNavigator(): React.JSX.Element {
  const navigate = usePresentationNavigate()
  const {preview} = usePresentationParams()
  const workspace = useActiveWorkspace()
  const studioBasePath = workspace?.activeWorkspace?.basePath || '/'

  const createPageIntent = useIntentLink({
    intent: 'create',
    params: {type: 'page', mode: 'presentation', preview},
  })

  return (
    <Box tone="default" flexGrow={1} height="100%">
      <Flex
        height="100%"
        flexDirection="column"
        justifyContent="space-between"
        flexBasis="0%"
        flexGrow={1}
      >
        <Flex padding={2} gap={1} flexDirection="column">
          <SelectableRow
            onClick={() => navigate('https://preview-kit-next-app-router.sanity.dev/')}
            pressed={preview?.startsWith('https://preview-kit-next-app-router')}
          >
            <VStack gap={2}>
              <Text size={0} muted as="div" trim={true}>
                Next.js
              </Text>
              <Text as="div" trim={true}>
                App Router
              </Text>
            </VStack>
          </SelectableRow>
          <SelectableRow
            onClick={() => navigate('https://preview-kit-next-pages-router.sanity.dev/')}
            pressed={preview?.startsWith('https://preview-kit-next-pages-router')}
          >
            <VStack gap={2}>
              <Text size={0} muted as="div" trim={true}>
                Next.js
              </Text>
              <Text as="div" trim={true}>
                Pages Router
              </Text>
            </VStack>
          </SelectableRow>
          <SelectableRow
            onClick={() => navigate('https://preview-kit-remix.sanity.dev/')}
            pressed={preview?.startsWith('https://preview-kit-remix')}
          >
            <Text as="div" trim={true}>
              Remix
            </Text>
          </SelectableRow>
          <SelectableRow
            onClick={() => navigate('https://next.sanity.build/blog?q=2025')}
            pressed={preview?.startsWith('https://next.sanity.build')}
          >
            <Text as="div" trim={true}>
              Blocked test
            </Text>
          </SelectableRow>
          <SelectableRow
            onClick={() => {
              const level1 = new URL(
                `${studioBasePath === '/' ? '' : studioBasePath}/presentation`,
                location.origin,
              )
              const level2 = new URL(level1, location.origin)
              level2.searchParams.set('preview', level1.toString())
              const level3 = new URL(level1, location.origin)
              level3.searchParams.set('preview', level2.toString())

              navigate(level3.toString())
            }}
            pressed={preview?.startsWith(`${location.origin}${studioBasePath}`)}
          >
            <Text as="div" trim={true}>
              Recursion test
            </Text>
          </SelectableRow>
        </Flex>
        <Flex padding={2} gap={1} flexDirection="column">
          <Button
            icon={AddDocumentIcon}
            text="New Page"
            mode="ghost"
            onClick={createPageIntent.onClick}
            href={createPageIntent.href}
            as="a"
          />
        </Flex>
      </Flex>
    </Box>
  )
}
