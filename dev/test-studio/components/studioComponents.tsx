import {createContext, use} from 'react'
import {
  definePlugin,
  type LayoutProps,
  type LogoProps,
  type NavbarProps,
  type ToolMenuProps,
} from 'sanity'
import {Text, Flex, Box, VStack} from '@sanity/ui'

import {toneProps} from '../ui/tones'

export const studioComponentsPlugin = definePlugin({
  name: 'studio-components-plugin',
  studio: {
    components: {
      layout: (props) => (
        <Box height="100%" data-testid="test-layout-plugin">
          {props.renderDefault(props)}
        </Box>
      ),
      // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
      logo: (props) => <Box data-testid="test-logo-plugin">{props.renderDefault(props)}</Box>,
      navbar: (props) => <Box data-testid="test-navbar-plugin">{props.renderDefault(props)}</Box>,
      toolMenu: (props) => (
        <Box data-testid="test-tool-menu-plugin">{props.renderDefault(props)}</Box>
      ),
    },
  },
})

// Layout
const TitleContext = createContext<string>('')
const useTitleContext = () => use(TitleContext)

export function CustomLayout(props: LayoutProps) {
  const {renderDefault} = props

  return (
    <TitleContext.Provider value="Context value">
      <Box height="100%" data-testid="test-layout-config">
        {renderDefault(props)}
      </Box>
    </TitleContext.Provider>
  )
}

// Logo
export function CustomLogo(props: LogoProps) {
  const title = useTitleContext()

  return props.renderDefault({...props, title})
}

// Navbar
export function CustomNavbar(props: NavbarProps) {
  return (
    <VStack data-testid="test-navbar-config">
      <Box padding={4} {...toneProps('primary')} data-testid="test-navbar-banner-config">
        <Flex alignItems="center" gap={4}>
          <Text
            weight="semibold"
            size={1}
            as="div"
            trim={true}
            style={{color: 'var(--card-fg-color)'}}
          >
            This banner is rendered with <code>{`components.navbar`}</code> in{' '}
            <code>{`defineConfig`}</code>
          </Text>
        </Flex>
      </Box>

      {props.renderDefault(props)}
    </VStack>
  )
}

// ToolMenu
export function CustomToolMenu(props: ToolMenuProps) {
  return (
    <Box
      data-testid="test-tool-menu-config"
      paddingX={1}
      paddingY={props.context === 'sidebar' ? 1 : undefined}
      radius={2}
      shadow={1}
      {...toneProps('primary')}
    >
      {props.renderDefault(props)}
    </Box>
  )
}
