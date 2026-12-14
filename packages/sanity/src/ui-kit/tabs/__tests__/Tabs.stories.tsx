import {CogIcon} from '@sanity/icons/Cog'
import {DocumentIcon} from '@sanity/icons/Document'
import {EditIcon} from '@sanity/icons/Edit'
import {type Meta, type StoryObj} from '@storybook/react-vite'
import {useState} from 'react'

import {Row} from '../../menu/__tests__/storyHelpers'
import {withKitScheme} from '../../theme/__tests__/KitStory'
import {Tab} from '../Tab'
import {TabList} from '../TabList'
import {TabPanel} from '../TabPanel'

function TabsExample() {
  const [selected, setSelected] = useState('edit')
  const tabs = [
    {id: 'edit', label: 'Edit', icon: EditIcon},
    {id: 'preview', label: 'Preview', icon: DocumentIcon},
    {id: 'settings', label: 'Settings', icon: CogIcon},
    {id: 'disabled', label: 'Disabled', icon: CogIcon, disabled: true},
  ]
  return (
    <div style={{width: 520}}>
      <TabList gap={1}>
        {tabs.map((tab) => (
          <Tab
            aria-controls={`${tab.id}-panel`}
            disabled={tab.disabled}
            icon={tab.icon}
            id={`${tab.id}-tab`}
            key={tab.id}
            label={tab.label}
            onClick={() => setSelected(tab.id)}
            selected={selected === tab.id}
          />
        ))}
      </TabList>
      {tabs.map((tab) => (
        <TabPanel
          aria-labelledby={`${tab.id}-tab`}
          hidden={selected !== tab.id}
          id={`${tab.id}-panel`}
          key={tab.id}
          padding={3}
        >
          {tab.label} panel
        </TabPanel>
      ))}
    </div>
  )
}

function Tones() {
  return (
    <Row>
      {(['default', 'primary', 'positive', 'caution', 'critical', 'suggest'] as const).map(
        (tone) => (
          <TabList gap={1} key={tone}>
            <Tab aria-controls="x" id={`${tone}-a`} label={tone} selected tone={tone} />
            <Tab aria-controls="x" id={`${tone}-b`} label="Other" tone={tone} />
          </TabList>
        ),
      )}
    </Row>
  )
}

/**
 * The tab family of the kit: `TabList` (Base UI's roving focus), `Tab` and `TabPanel`. The
 * selected tab is the one with `selected`, as for the tabs of `@sanity/ui`.
 */
const meta = {
  title: 'UI Kit/Tabs',
  component: TabList,
  parameters: {chromatic: {delay: 100}},
} satisfies Meta<typeof TabList>

export default meta
type Story = StoryObj<typeof meta>

export const Light: Story = {
  decorators: [withKitScheme('light')],
  render: () => <TabsExample />,
}

export const Dark: Story = {
  decorators: [withKitScheme('dark')],
  render: () => <TabsExample />,
}

export const TonesLight: Story = {
  decorators: [withKitScheme('light')],
  render: () => <Tones />,
}

export const TonesDark: Story = {
  decorators: [withKitScheme('dark')],
  render: () => <Tones />,
}
