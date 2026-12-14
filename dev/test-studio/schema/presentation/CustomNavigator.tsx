import {Button} from '@astryxdesign/core/Button'
import {ClickableCard} from '@astryxdesign/core/ClickableCard'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {AddDocumentIcon} from '@sanity/icons/AddDocument'
import * as stylex from '@stylexjs/stylex'
import {useActiveWorkspace} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver'
import {usePresentationNavigate, usePresentationParams} from 'sanity/presentation'
import {useIntentLink} from 'sanity/router'

const styles = stylex.create({
  root: {flex: 1},
})

function NavigatorCard(props: {
  children: React.ReactNode
  label: string
  onClick: () => void
  pressed?: boolean
}) {
  return (
    <ClickableCard
      label={props.label}
      onClick={props.onClick}
      padding={3}
      variant={props.pressed ? 'blue' : 'default'}
    >
      {props.children}
    </ClickableCard>
  )
}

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
    <VStack height="100%" justify="between" xstyle={styles.root}>
      <VStack padding={2} gap={1}>
        <NavigatorCard
          label="Next.js App Router"
          onClick={() => navigate('https://preview-kit-next-app-router.sanity.dev/')}
          pressed={preview?.startsWith('https://preview-kit-next-app-router')}
        >
          <VStack gap={2}>
            <Text size="xsm" color="secondary" as="div">
              Next.js
            </Text>
            <Text as="div">App Router</Text>
          </VStack>
        </NavigatorCard>
        <NavigatorCard
          label="Next.js Pages Router"
          onClick={() => navigate('https://preview-kit-next-pages-router.sanity.dev/')}
          pressed={preview?.startsWith('https://preview-kit-next-pages-router')}
        >
          <VStack gap={2}>
            <Text size="xsm" color="secondary" as="div">
              Next.js
            </Text>
            <Text as="div">Pages Router</Text>
          </VStack>
        </NavigatorCard>
        <NavigatorCard
          label="Remix"
          onClick={() => navigate('https://preview-kit-remix.sanity.dev/')}
          pressed={preview?.startsWith('https://preview-kit-remix')}
        >
          <Text as="div">Remix</Text>
        </NavigatorCard>
        <NavigatorCard
          label="Blocked test"
          onClick={() => navigate('https://next.sanity.build/blog?q=2025')}
          pressed={preview?.startsWith('https://next.sanity.build')}
        >
          <Text as="div">Blocked test</Text>
        </NavigatorCard>
        <NavigatorCard
          label="Recursion test"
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
          <Text as="div">Recursion test</Text>
        </NavigatorCard>
      </VStack>
      <VStack padding={2} gap={1}>
        <Button
          icon={<Icon icon={AddDocumentIcon} />}
          label="New Page"
          variant="ghost"
          onClick={createPageIntent.onClick}
          href={createPageIntent.href}
        />
      </VStack>
    </VStack>
  )
}
