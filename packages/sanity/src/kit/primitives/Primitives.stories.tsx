import {AddIcon} from '@sanity/icons/Add'
import {SearchIcon} from '@sanity/icons/Search'
import {TrashIcon} from '@sanity/icons/Trash'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {
  Avatar,
  AvatarCounter,
  AvatarStack,
  Badge,
  Box,
  Button,
  Card,
  Code,
  Container,
  Eyebrow,
  Flex,
  Grid,
  Heading,
  HStack,
  IconButton,
  Icon,
  Inline,
  KBD,
  KitRoot,
  Label,
  Link,
  PressArea,
  Skeleton,
  Spinner,
  Stack,
  Text,
  TextSkeleton,
  VStack,
  type ButtonTone,
  type CardTone,
  type ColorScheme,
} from '..'

const COPY = {
  arrow: 'Arrow',
  avatars: 'Avatars',
  badges: 'Badges',
  buttons_default_ghost_and_bleed_in_every_tone: 'Buttons: default, ghost and bleed in every tone',
  card_tones: 'Card tones',
  delete: 'Delete',
  disabled: 'Disabled',
  fill: 'Fill',
  font_size_0: 'Font size 0',
  font_size_1: 'Font size 1',
  font_size_2: 'Font size 2',
  layout: 'Layout',
  link: 'Link',
  loading: 'Loading',
  press_area: 'Press area',
  right_icon: 'Right icon',
  round: 'Round',
  search: 'Search',
  selected: 'Selected',
  text_sizes: 'Text sizes',
}

const LEVEL = 'tertiary'
const AVATAR_SIZES = [0, 1, 2, 3] as const
const avatarTitle = (size: number): string => `Size ${size}`

const CARD_TONES: CardTone[] = [
  'default',
  'transparent',
  'neutral',
  'primary',
  'suggest',
  'positive',
  'caution',
  'critical',
]

const BUTTON_TONES: ButtonTone[] = [
  'default',
  'neutral',
  'primary',
  'suggest',
  'positive',
  'caution',
  'critical',
]

const BADGE_TONES = [
  'default',
  'neutral',
  'primary',
  'suggest',
  'positive',
  'caution',
  'critical',
] as const

function Section(props: {title: string; children: React.ReactNode}) {
  return (
    <Stack gap={3}>
      <Label size={1} muted>
        {props.title}
      </Label>
      {props.children}
    </Stack>
  )
}

function ToneCard({tone}: {tone: CardTone}) {
  return (
    <Card tone={tone} padding={3} radius={3} border data-testid={`card-${tone}`}>
      <Stack gap={3}>
        <Heading as="h3" size={1}>
          {tone}
        </Heading>
        <Text size={1}>Body text in the {tone} tone.</Text>
        <Text size={1} muted>
          Muted text.
        </Text>
        <Text size={1} accent>
          Accent text.
        </Text>
        <Inline gap={2}>
          <Label size={0}>Label</Label>
          <Code inline size={1}>
            code
          </Code>
          <KBD>⌘K</KBD>
          <Link href="#links" underlined>
            Link
          </Link>
        </Inline>
        <Flex gap={2} align="center">
          <Icon icon={SearchIcon} size={1} />
          <Icon icon={AddIcon} size={1} muted />
          <Icon icon={TrashIcon} size={1} tone="critical" />
          <Spinner size={1} />
        </Flex>
        <Card as="button" padding={2} radius={2} data-testid={`pressable-${tone}`}>
          <Text size={1}>A card that is a button</Text>
        </Card>
        <Card as="button" padding={2} radius={2} selected>
          <Text size={1}>Selected</Text>
        </Card>
        <Card as="button" padding={2} radius={2} disabled>
          <Text size={1}>Disabled</Text>
        </Card>
      </Stack>
    </Card>
  )
}

function Gallery() {
  return (
    <Container width={4} padding={4}>
      <Stack gap={6}>
        <Section title={COPY.card_tones}>
          <Grid gap={3} gridTemplateColumns={[1, 2, 4]}>
            {CARD_TONES.map((tone) => (
              <ToneCard key={tone} tone={tone} />
            ))}
          </Grid>
        </Section>

        <Section title={COPY.text_sizes}>
          <Stack gap={3}>
            {[0, 1, 2, 3, 4].map((size) => (
              <Text key={size} size={size}>
                Text size {size}: The quick brown fox jumps over the lazy dog
              </Text>
            ))}
            {[0, 1, 2, 3, 4, 5].map((size) => (
              <Heading key={size} size={size}>
                Heading size {size}
              </Heading>
            ))}
            {[0, 1, 2, 3, 4, 5].map((size) => (
              <Label key={size} size={size}>
                Label size {size}
              </Label>
            ))}
            {[0, 1, 2, 3, 4].map((size) => (
              <Code key={size} size={size}>
                {`code size ${size}`}
              </Code>
            ))}
            <Eyebrow as="div" size={1}>
              Eyebrow
            </Eyebrow>
            <Text size={1} weight="medium">
              Medium
            </Text>
            <Text size={1} weight="semibold">
              Semibold
            </Text>
            <Text size={1} weight="bold">
              Bold
            </Text>
            <Text size={1} textOverflow="ellipsis">
              A very long line of text that is cut off with an ellipsis when it does not fit in the
              space it has been given by the container around it, which is narrow
            </Text>
            <Code language="json" size={1}>
              {'{"title": "Highlighted", "count": 3, "ok": true, "none": null}'}
            </Code>
          </Stack>
        </Section>

        <Section title={COPY.buttons_default_ghost_and_bleed_in_every_tone}>
          <Stack gap={3}>
            {(['default', 'ghost', 'bleed'] as const).map((mode) => (
              <Flex key={mode} gap={2} wrap="wrap">
                {BUTTON_TONES.map((tone) => (
                  <Button
                    key={tone}
                    mode={mode}
                    tone={tone}
                    text={`${mode} ${tone}`}
                    icon={AddIcon}
                  />
                ))}
                <Button mode={mode} text={COPY.selected} selected />
                <Button mode={mode} text={COPY.disabled} disabled />
                <Button mode={mode} text={COPY.loading} loading />
              </Flex>
            ))}
            <Flex gap={2} align="center" wrap="wrap">
              <Button text={COPY.font_size_0} fontSize={0} padding={2} />
              <Button text={COPY.font_size_1} fontSize={1} padding={3} />
              <Button text={COPY.font_size_2} fontSize={2} />
              <Button text={COPY.round} radius="full" />
              <Button text={COPY.right_icon} iconRight={AddIcon} />
              <IconButton icon={SearchIcon} aria-label={COPY.search} />
              <IconButton icon={TrashIcon} aria-label={COPY.delete} level={LEVEL} tone="critical" />
              <Button text={COPY.link} as="a" href="#links" mode="ghost" />
            </Flex>
            <Box width="320px">
              <Button text={COPY.fill} width="fill" justify="space-between" iconRight={AddIcon} />
            </Box>
            <PressArea aria-label={COPY.press_area} style={{width: 160}}>
              <Text size={1}>A press area</Text>
            </PressArea>
          </Stack>
        </Section>

        <Section title={COPY.badges}>
          <Inline gap={2}>
            {BADGE_TONES.map((tone) => (
              <Badge key={tone} tone={tone}>
                {tone}
              </Badge>
            ))}
            <Badge fontSize={2} padding={2} radius={3}>
              Larger
            </Badge>
          </Inline>
        </Section>

        <Section title={COPY.avatars}>
          <Flex gap={3} align="center">
            {AVATAR_SIZES.map((size) => (
              <Avatar
                key={size}
                size={size}
                initials="AB"
                color="purple"
                title={avatarTitle(size)}
              />
            ))}
            {(['gray', 'blue', 'magenta', 'red', 'orange', 'yellow', 'green', 'cyan'] as const).map(
              (color) => (
                <Avatar key={color} initials="CD" color={color} title={color} />
              ),
            )}
            <Avatar initials="TP" arrowPosition="bottom" color="green" title={COPY.arrow} />
            <AvatarStack maxLength={4}>
              <Avatar initials="A" color="red" />
              <Avatar initials="B" color="blue" />
              <Avatar initials="C" color="green" />
              <AvatarCounter count={7} />
            </AvatarStack>
          </Flex>
        </Section>

        <Section title={COPY.layout}>
          <Stack gap={3}>
            <Card padding={3} border radius={2} tone="transparent">
              <HStack gap={2}>
                <Card padding={2} radius={1} shadow={1}>
                  <Text size={1}>HStack</Text>
                </Card>
                <Card padding={2} radius={1} shadow={2}>
                  <Text size={1}>shadow 2</Text>
                </Card>
                <Card padding={2} radius={1} shadow={3}>
                  <Text size={1}>shadow 3</Text>
                </Card>
              </HStack>
            </Card>
            <Card padding={3} border radius={2} tone="transparent">
              <VStack gap={2}>
                <Card padding={2} radius={1} borderBottom>
                  <Text size={1}>VStack, border bottom</Text>
                </Card>
                <Card padding={[1, 3]} radius={1} borderTop borderLeft>
                  <Text size={1}>Responsive padding, border top and left</Text>
                </Card>
              </VStack>
            </Card>
            <Skeleton animated radius={2} style={{height: 24}} />
            <TextSkeleton size={1} animated radius={1} />
          </Stack>
        </Section>
      </Stack>
    </Container>
  )
}

function GalleryInRoot({scheme}: {scheme: ColorScheme}) {
  return (
    <KitRoot scheme={scheme} syncDocument={false}>
      <Gallery />
    </KitRoot>
  )
}

/**
 * Every primitive of the Studio kit in each tone, as it renders with the shared Sanity theme.
 * The colours are the theme's `light-dark()` pairs, so the two stories only differ in the
 * `color-scheme` the root sets.
 */
const meta = {
  title: 'Kit/Primitives',
  component: GalleryInRoot,
  parameters: {layout: 'fullscreen'},
} satisfies Meta<typeof GalleryInRoot>

export default meta
type Story = StoryObj<typeof meta>

export const Light: Story = {args: {scheme: 'light'}}

export const Dark: Story = {args: {scheme: 'dark'}}
