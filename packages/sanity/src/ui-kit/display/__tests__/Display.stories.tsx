import {AddIcon} from '@sanity/icons/Add'
import {CheckmarkCircleIcon} from '@sanity/icons/CheckmarkCircle'
import {type Meta, type StoryObj} from '@storybook/react-vite'
import {type CSSProperties} from 'react'

import {
  Avatar,
  type AvatarColor,
  AvatarCounter,
  AvatarStack,
  Badge,
  type BadgeTone,
  Breadcrumbs,
  CodeSkeleton,
  HeadingSkeleton,
  Icon,
  LabelSkeleton,
  Skeleton,
  Spinner,
  TextSkeleton,
  VisuallyHidden,
} from '..'
import {KitSchemes} from '../../theme/__tests__/KitStory'
import {Link} from '../../typography/Link/Link'
import {Text} from '../../typography/Text/Text'

const BADGE_TONES: BadgeTone[] = [
  'default',
  'neutral',
  'primary',
  'suggest',
  'positive',
  'caution',
  'critical',
]
const AVATAR_COLORS: AvatarColor[] = [
  'gray',
  'blue',
  'purple',
  'magenta',
  'red',
  'orange',
  'yellow',
  'green',
  'cyan',
]
const ICON_SIZES = [0, 1, 2, 3, 4] as const
const TONES = ['neutral', 'positive', 'suggest', 'caution', 'critical'] as const

const column: CSSProperties = {display: 'grid', gap: 16, justifyItems: 'start'}
const row: CSSProperties = {alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: 12}

// A 1x1 pixel image, so the stories need no network
const IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#7c3aed"/><circle cx="32" cy="26" r="12" fill="#ddd6fe"/><rect x="12" y="42" width="40" height="22" rx="11" fill="#ddd6fe"/></svg>',
  )

/**
 * The display area of the Studio UI kit, on the light and the dark scheme: icons, spinners,
 * badges, avatars, skeletons and breadcrumbs.
 */
const meta = {
  title: 'UI Kit/Display',
  component: Badge,
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Icons: Story = {
  render: () => (
    <KitSchemes>
      <div style={column}>
        <div style={row}>
          {ICON_SIZES.map((size) => (
            <Icon icon={AddIcon} key={size} size={size} />
          ))}
          <Icon icon={AddIcon} muted />
          {TONES.map((tone) => (
            <Icon icon={CheckmarkCircleIcon} key={tone} tone={tone} />
          ))}
        </div>
        <div style={row}>
          {ICON_SIZES.map((size) => (
            <Spinner key={size} size={size} />
          ))}
          <Spinner muted />
        </div>
        <div style={row}>
          <Text as="div" size={2} trim>
            Trimmed text
          </Text>
          <Icon icon={AddIcon} size={2} trim style={{outline: '1px dashed magenta'}} />
        </div>
      </div>
    </KitSchemes>
  ),
}

export const Badges: Story = {
  render: () => (
    <KitSchemes>
      <div style={column}>
        <div style={row}>
          {BADGE_TONES.map((tone) => (
            <Badge key={tone} tone={tone}>
              {tone}
            </Badge>
          ))}
        </div>
        <div style={row}>
          {([0, 1, 2] as const).map((fontSize) => (
            <Badge fontSize={fontSize} key={fontSize} tone="primary">
              Font size {fontSize}
            </Badge>
          ))}
          <Badge padding={2} radius={2} tone="positive">
            Padding 2, radius 2
          </Badge>
          <Badge radius={0} tone="caution">
            Square
          </Badge>
        </div>
      </div>
    </KitSchemes>
  ),
}

export const Avatars: Story = {
  render: () => (
    <KitSchemes>
      <div style={column}>
        <div style={row}>
          {AVATAR_COLORS.map((color) => (
            <Avatar color={color} initials="AB" key={color} title={color} />
          ))}
        </div>
        <div style={row}>
          {([0, 1, 2, 3] as const).map((size) => (
            <Avatar color="purple" initials="SA" key={size} size={size} />
          ))}
          {([0, 1, 2, 3] as const).map((size) => (
            <Avatar key={size} size={size} src={IMAGE} />
          ))}
        </div>
        <div style={row}>
          <Avatar color="green" initials="ON" size={2} status="online" />
          <Avatar color="green" initials="ED" size={2} src={IMAGE} status="editing" />
          <Avatar color="green" initials="IN" size={2} src={IMAGE} status="inactive" />
          <Avatar color="red" initials="TO" size={2} arrowPosition="top" />
          <Avatar color="red" initials="BO" size={2} arrowPosition="bottom" />
          <Avatar as="button" color="cyan" initials="BT" size={2} />
        </div>
        <div style={row}>
          <AvatarStack maxLength={4} size={1}>
            <Avatar color="blue" initials="A" />
            <Avatar color="orange" initials="B" />
            <Avatar color="magenta" initials="C" />
          </AvatarStack>
          <AvatarStack maxLength={3} size={2}>
            {AVATAR_COLORS.map((color) => (
              <Avatar color={color} initials={color.slice(0, 1)} key={color} />
            ))}
          </AvatarStack>
          <AvatarCounter count={12} size={0} />
          <AvatarCounter count={12} size={1} />
          <AvatarCounter count={12} size={2} />
          <AvatarCounter count={12} size={3} />
        </div>
      </div>
    </KitSchemes>
  ),
}

export const Skeletons: Story = {
  render: () => (
    <KitSchemes>
      <div style={{...column, justifyItems: 'stretch', width: 280}}>
        <Skeleton animated radius={3} style={{height: 48}} />
        <Skeleton radius={3} style={{height: 24}} />
        <TextSkeleton animated radius={1} size={1} />
        <TextSkeleton animated radius={1} size={2} />
        <TextSkeleton animated radius={1} size={4} />
        <LabelSkeleton animated radius={1} size={2} />
        <HeadingSkeleton animated radius={1} size={3} />
        <CodeSkeleton animated radius={1} size={2} />
      </div>
    </KitSchemes>
  ),
}

export const BreadcrumbsAndVisuallyHidden: Story = {
  render: () => (
    <KitSchemes>
      <div style={column}>
        <Breadcrumbs>
          <Text size={1}>
            <Link href="#a">Documents</Link>
          </Text>
          <Text size={1}>
            <Link href="#b">Articles</Link>
          </Text>
          <Text size={1}>Current</Text>
        </Breadcrumbs>
        <Breadcrumbs maxLength={3}>
          <Text size={1}>
            <Link href="#a">One</Link>
          </Text>
          <Text size={1}>
            <Link href="#b">Two</Link>
          </Text>
          <Text size={1}>
            <Link href="#c">Three</Link>
          </Text>
          <Text size={1}>
            <Link href="#d">Four</Link>
          </Text>
          <Text size={1}>
            <Link href="#e">Five</Link>
          </Text>
        </Breadcrumbs>
        <Breadcrumbs gap={4} separator=">">
          <Text size={1}>
            <Link href="#a">Wide</Link>
          </Text>
          <Text size={1}>
            <Link href="#b">Gaps</Link>
          </Text>
        </Breadcrumbs>
        <Text size={1}>
          A visually hidden text follows this sentence.
          <VisuallyHidden>Only a screen reader reads this.</VisuallyHidden>
        </Text>
      </div>
    </KitSchemes>
  ),
}
