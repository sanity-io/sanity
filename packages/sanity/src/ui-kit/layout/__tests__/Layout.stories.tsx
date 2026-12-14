import '@repo/eval-sanity-theme/css/fonts.css'

import {type Meta, type StoryObj} from '@storybook/react-vite'
import {type ReactNode} from 'react'

import {
  Box,
  Card,
  type CardProps,
  Container,
  Flex,
  Grid,
  HStack,
  Inline,
  KitProvider,
  type KitScheme,
  type KitTone,
  Stack,
  VStack,
} from '../../index'
import {caption, cell, label} from './Layout.stories.css'

const TONES: KitTone[] = [
  'default',
  'transparent',
  'neutral',
  'primary',
  'suggest',
  'positive',
  'caution',
  'critical',
]
const SCHEMES: KitScheme[] = ['light', 'dark']

/**
 * The layout primitives of the Studio UI kit (arm 3, Panda CSS on Base UI) and the `Card`, which
 * sets the `--card-*` colour variables for its tone. Every story shows the light and the dark
 * scheme side by side.
 */
const meta = {
  title: 'UI Kit/Layout',
  component: Card,
  parameters: {layout: 'fullscreen'},
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

function Cell({children}: {children?: ReactNode}) {
  return <div className={cell}>{children}</div>
}

/** One scheme of a story: a Card that paints the surface the scheme gives its children */
function Scheme({scheme, children}: {scheme: KitScheme; children: ReactNode}) {
  return (
    <KitProvider scheme={scheme}>
      <Card data-testid={`scheme-${scheme}`} flex={1} padding={4}>
        <Stack gap={5}>{children}</Stack>
      </Card>
    </KitProvider>
  )
}

function BothSchemes({children}: {children: ReactNode}) {
  return (
    <Flex>
      {SCHEMES.map((scheme) => (
        <Scheme key={scheme} scheme={scheme}>
          {children}
        </Scheme>
      ))}
    </Flex>
  )
}

function Section({title, children}: {title: string; children: ReactNode}) {
  return (
    <Stack gap={3}>
      <div className={caption}>{title}</div>
      {children}
    </Stack>
  )
}

const BUTTON_STATES: Array<{name: string; props: Partial<CardProps<'button'>>}> = [
  {name: 'enabled', props: {}},
  {name: 'hovered', props: {'data-hovered': ''} as Partial<CardProps<'button'>>},
  {name: 'pressed', props: {pressed: true}},
  {name: 'selected', props: {selected: true}},
  {name: 'disabled', props: {disabled: true}},
]

/** Box, Flex, Grid, Stack, Inline, VStack, HStack and Container with their spacing props */
export const Primitives: Story = {
  render: () => (
    <BothSchemes>
      <Section title="Box: padding, margin and a border">
        <Box border padding={3} radius={2}>
          <Box padding={2} marginTop={2} marginLeft={3}>
            <Cell>padding 3, child padding 2, margin top 2 and left 3</Cell>
          </Box>
        </Box>
      </Section>
      <Section title="Flex: gap, align, justify, grow and a v4 spelling">
        <Flex gap={3} alignItems="center" justifyContent="space-between">
          <Cell>one</Cell>
          <Box flexGrow={1}>
            <Cell>grows</Cell>
          </Box>
          <Cell>three</Cell>
        </Flex>
        <Flex gap={2} align="flex-end" justify="center" direction="row" wrap="wrap">
          <Cell>align and justify</Cell>
          <Box padding={4}>
            <Cell>taller</Cell>
          </Box>
        </Flex>
        <Flex gap={2} direction="column" style={{width: 160}}>
          <Cell>column</Cell>
          <Cell>column</Cell>
        </Flex>
      </Section>
      <Section title="Grid: columns, gap and item placement">
        <Grid gridTemplateColumns={3} gap={2}>
          <Cell>1</Cell>
          <Cell>2</Cell>
          <Cell>3</Cell>
          <Box gridColumn="full">
            <Cell>full</Cell>
          </Box>
          <Box gridColumn={2}>
            <Cell>span 2</Cell>
          </Box>
          <Cell>1</Cell>
        </Grid>
        <Grid columns={2} gapX={4} gapY={1}>
          <Cell>columns 2</Cell>
          <Cell>gapX 4</Cell>
          <Cell>gapY 1</Cell>
          <Cell>v4 spelling</Cell>
        </Grid>
        <Grid gridTemplateColumns="auto 1fr" gap={2}>
          <Cell>auto</Cell>
          <Cell>1fr</Cell>
        </Grid>
      </Section>
      <Section title="Stack, VStack, HStack and Inline">
        <Stack gap={2}>
          <Cell>Stack</Cell>
          <Cell>gap 2</Cell>
        </Stack>
        <VStack gap={1}>
          <Cell>VStack</Cell>
          <Cell>gap 1</Cell>
        </VStack>
        <HStack gap={2}>
          <Cell>HStack</Cell>
          <Cell>gap 2</Cell>
          <Cell>wraps</Cell>
        </HStack>
        <Inline gap={2}>
          <Cell>Inline</Cell>
          <Cell>gap 2</Cell>
          <Cell>wraps</Cell>
          <Cell>in both</Cell>
          <Cell>directions</Cell>
        </Inline>
      </Section>
      <Section title="Container: the width scale">
        <Stack gap={2}>
          {[0, 1].map((size) => (
            <Container key={size} size={size as 0 | 1}>
              <Cell>size {size}</Cell>
            </Container>
          ))}
        </Stack>
      </Section>
    </BothSchemes>
  ),
}

/** Every tone as a block, with a border, muted, with shadow and with each radius */
export const CardTones: Story = {
  render: () => (
    <BothSchemes>
      {TONES.map((tone) => (
        <Section key={tone} title={`tone ${tone}`}>
          <Card data-testid={`card-${tone}`} tone={tone} padding={3} radius={3} border>
            <Stack gap={3}>
              <div className={label}>Foreground on the surface of the {tone} tone</div>
              <Flex gap={2}>
                <Card flex={1} tone="inherit" padding={2} radius={2} muted>
                  <div className={label}>muted</div>
                </Card>
                <Card flex={1} tone="inherit" padding={2} radius={2} shadow={2}>
                  <div className={label}>shadow 2</div>
                </Card>
                <Card flex={1} tone="inherit" padding={2} radius={2} borderTop borderBottom>
                  <div className={label}>borderTop, borderBottom</div>
                </Card>
              </Flex>
            </Stack>
          </Card>
        </Section>
      ))}
    </BothSchemes>
  ),
}

/** Every tone as a button Card in each state: enabled, hovered, pressed, selected and disabled */
export const CardStates: Story = {
  render: () => (
    <BothSchemes>
      {TONES.map((tone) => (
        <Section key={tone} title={`tone ${tone}`}>
          <Flex gap={2}>
            {BUTTON_STATES.map(({name, props}) => (
              <Card
                key={name}
                as="button"
                flex={1}
                data-testid={`button-${tone}-${name}`}
                tone={tone}
                padding={3}
                radius={2}
                border
                {...props}
              >
                <div className={label}>{name}</div>
              </Card>
            ))}
          </Flex>
        </Section>
      ))}
      <Section title="anchor Card and the focus ring">
        <Flex gap={2}>
          <Card as="a" href="#anchor" flex={1} padding={3} radius={2} border>
            <div className={label}>as a</div>
          </Card>
          <Card as="button" flex={1} padding={3} radius={2} border __unstable_focusRing>
            <div className={label}>focus me: ring</div>
          </Card>
        </Flex>
      </Section>
    </BothSchemes>
  ),
}

/** A Card that flips the scheme of its subtree, and flips back inside */
export const NestedScheme: Story = {
  render: () => (
    <BothSchemes>
      <Card tone="primary" padding={3} radius={3} border data-testid="outer">
        <Stack gap={3}>
          <div className={label}>This scheme, primary tone</div>
          <Card scheme="dark" tone="default" padding={3} radius={2} border data-testid="dark">
            <Stack gap={3}>
              <div className={label}>scheme dark</div>
              <Card scheme="light" tone="positive" padding={3} radius={2} border>
                <div className={label}>scheme light, positive</div>
              </Card>
              <Card as="button" tone="critical" padding={3} radius={2} border>
                <div className={label}>button, critical, dark</div>
              </Card>
            </Stack>
          </Card>
        </Stack>
      </Card>
    </BothSchemes>
  ),
}

/** The checkerboard behind transparent content, and a Card that fills its parent */
export const Checkered: Story = {
  render: () => (
    <BothSchemes>
      <Card __unstable_checkered padding={5} radius={2} border data-testid="checkered">
        <Card padding={3} radius={2} shadow={1}>
          <div className={label}>content on a checkerboard</div>
        </Card>
      </Card>
    </BothSchemes>
  ),
}
