import {AddIcon} from '@sanity/icons/Add'
import {type Meta, type StoryObj} from '@storybook/react-vite'
import {type CSSProperties} from 'react'
import {registerLanguage} from 'react-refractor'
import json from 'refractor/json'

import {
  Code,
  Eyebrow,
  Heading,
  Hotkeys,
  KBD,
  Label,
  Link,
  Text,
  type FontWeight,
  type Tone,
} from '..'
import {Icon} from '../../display/Icon/Icon'
import {KitSchemes} from '../../theme/__tests__/KitStory'

registerLanguage(json)

const TEXT_SIZES = [0, 1, 2, 3, 4] as const
const HEADING_SIZES = [0, 1, 2, 3, 4, 5] as const
const WEIGHTS: FontWeight[] = ['regular', 'medium', 'semibold', 'bold']
const TONES: Tone[] = ['neutral', 'positive', 'suggest', 'caution', 'critical']

const column: CSSProperties = {display: 'grid', gap: 16, justifyItems: 'start'}
const row: CSSProperties = {alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: 12}
const box: CSSProperties = {outline: '1px dashed rgb(255 0 255 / 0.5)'}

/**
 * The typography area of the Studio UI kit, on the light and the dark scheme. Text, Heading,
 * Label, Eyebrow and Code take their sizes, weights and fonts from the Sanity theme tokens, and
 * their colors from the `--card-*` variables of the nearest Card.
 */
const meta = {
  title: 'UI Kit/Typography',
  component: Text,
  parameters: {chromatic: {disableSnapshot: false}},
} satisfies Meta<typeof Text>

export default meta
type Story = StoryObj<typeof meta>

export const TextSizes: Story = {
  render: () => (
    <KitSchemes>
      <div style={column}>
        {TEXT_SIZES.map((size) => (
          <Text key={size} size={size}>
            Size {size}: The quick brown fox jumps over the lazy dog
          </Text>
        ))}
        <Text size={[0, 2, 4]}>Responsive size [0, 2, 4]</Text>
      </div>
    </KitSchemes>
  ),
}

export const TextWeightsAndColors: Story = {
  render: () => (
    <KitSchemes>
      <div style={column}>
        {WEIGHTS.map((weight) => (
          <Text key={weight} weight={weight}>
            Weight {weight}
          </Text>
        ))}
        <Text>Default</Text>
        <Text muted>Muted</Text>
        <Text accent>Accent</Text>
      </div>
    </KitSchemes>
  ),
}

export const TextTones: Story = {
  render: () => (
    <KitSchemes>
      <div style={column}>
        {TONES.map((tone) => (
          <div key={tone} style={row}>
            <Text tone={tone}>Tone {tone}</Text>
            <Text muted tone={tone}>
              Muted
            </Text>
            <Icon icon={AddIcon} tone={tone} />
          </div>
        ))}
      </div>
    </KitSchemes>
  ),
}

export const TextTrim: Story = {
  render: () => (
    <KitSchemes>
      <div style={column}>
        {TEXT_SIZES.map((size) => (
          <div key={size} style={row}>
            <Text as="div" size={size} style={box} trim>
              Trimmed {size}
            </Text>
            <Text as="div" size={size} style={box}>
              Untrimmed {size}
            </Text>
          </div>
        ))}
      </div>
    </KitSchemes>
  ),
}

export const TextAlignAndTruncate: Story = {
  render: () => (
    <KitSchemes>
      <div
        style={{
          ...column,
          gridTemplateColumns: 'minmax(0, 1fr)',
          justifyItems: 'stretch',
          width: 240,
        }}
      >
        <Text align="left" as="div">
          Left
        </Text>
        <Text align="center" as="div">
          Center
        </Text>
        <Text align="right" as="div">
          Right
        </Text>
        <Text as="div" truncate={1}>
          One line of text that is much too long to fit in the width it has
        </Text>
        <Text as="div" trim truncate={1}>
          Trimmed, one line of text that is much too long to fit in the width it has
        </Text>
        <Text as="div" truncate={2}>
          Two lines of text that is much too long to fit in the width it has, so it wraps once and
          then clips with an ellipsis at the end of the second line
        </Text>
        <Text as="div" textOverflow="ellipsis">
          The v4 spelling: textOverflow ellipsis, one line only
        </Text>
      </div>
    </KitSchemes>
  ),
}

export const TextDescendants: Story = {
  render: () => (
    <KitSchemes>
      <div style={column}>
        <Text as="p">
          Text with <code>inline code</code>, a <a href="#anchor">link</a>, <strong>strong</strong>{' '}
          text and an inline icon <AddIcon /> of its own.
        </Text>
        <Text as="p" size={1}>
          The same at size 1, with <code>code</code> and a <a href="#anchor">link</a>.
        </Text>
      </div>
    </KitSchemes>
  ),
}

export const Headings: Story = {
  render: () => (
    <KitSchemes>
      <div style={column}>
        {HEADING_SIZES.map((size) => (
          <Heading key={size} size={size}>
            Heading {size}
          </Heading>
        ))}
        <Heading as="h1" size={2} trim>
          Trimmed h1, size 2
        </Heading>
        <Heading size={3} weight="medium">
          Medium weight
        </Heading>
      </div>
    </KitSchemes>
  ),
}

export const LabelsAndEyebrows: Story = {
  render: () => (
    <KitSchemes>
      <div style={column}>
        {HEADING_SIZES.map((size) => (
          <Label key={size} size={size}>
            Label {size}
          </Label>
        ))}
        <Label muted>Muted label</Label>
        {HEADING_SIZES.map((size) => (
          <Eyebrow key={size} size={size}>
            Eyebrow {size}
          </Eyebrow>
        ))}
        <Eyebrow muted tone="critical" as="div" trim>
          Muted critical eyebrow
        </Eyebrow>
      </div>
    </KitSchemes>
  ),
}

export const CodeBlocks: Story = {
  render: () => (
    <KitSchemes>
      <div style={column}>
        {TEXT_SIZES.map((size) => (
          <Code inline key={size} size={size}>
            code size {size}
          </Code>
        ))}
        <Code language="json" size={1}>
          {JSON.stringify({name: 'Sanity', studio: true, version: 7, tags: ['a', 'b']}, null, 2)}
        </Code>
        <Code muted size={1}>
          {'const muted = true'}
        </Code>
      </div>
    </KitSchemes>
  ),
}

export const LinksAndKeys: Story = {
  render: () => (
    <KitSchemes>
      <div style={column}>
        <Text>
          <Link href="#a">Underlined link</Link> and{' '}
          <Link href="#b" underlined={false}>
            a link underlined on hover
          </Link>
        </Text>
        <div style={row}>
          <KBD>Ctrl</KBD>
          <KBD fontSize={1} padding={2}>
            K
          </KBD>
          <Hotkeys keys={['Ctrl', 'Shift', 'P']} />
        </div>
      </div>
    </KitSchemes>
  ),
}
