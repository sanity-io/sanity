import {Card} from '@astryxdesign/core/Card'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {createContext, use} from 'react'
import {
  definePlugin,
  type LayoutProps,
  type LogoProps,
  type NavbarProps,
  type ToolMenuProps,
} from 'sanity'

const styles = stylex.create({
  fill: {height: '100%'},
})

export const studioComponentsPlugin = definePlugin({
  name: 'studio-components-plugin',
  studio: {
    components: {
      layout: (props) => (
        <div data-testid="test-layout-plugin" {...stylex.props(styles.fill)}>
          {props.renderDefault(props)}
        </div>
      ),
      // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
      logo: (props) => <div data-testid="test-logo-plugin">{props.renderDefault(props)}</div>,
      navbar: (props) => <div data-testid="test-navbar-plugin">{props.renderDefault(props)}</div>,
      toolMenu: (props) => (
        <div data-testid="test-tool-menu-plugin">{props.renderDefault(props)}</div>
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
      <div data-testid="test-layout-config" {...stylex.props(styles.fill)}>
        {renderDefault(props)}
      </div>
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
      <Card variant="blue" padding={5} data-testid="test-navbar-banner-config">
        <HStack align="center" gap={5}>
          <Text type="supporting" weight="semibold" as="div">
            This banner is rendered with <code>{`components.navbar`}</code> in{' '}
            <code>{`defineConfig`}</code>
          </Text>
        </HStack>
      </Card>

      {props.renderDefault(props)}
    </VStack>
  )
}

// ToolMenu
export function CustomToolMenu(props: ToolMenuProps) {
  return (
    <Card
      data-testid="test-tool-menu-config"
      variant="blue"
      padding={props.context === 'sidebar' ? 1 : 0}
      elevation="low"
    >
      {props.renderDefault(props)}
    </Card>
  )
}
