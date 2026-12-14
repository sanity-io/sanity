import {AddIcon} from '@sanity/icons/Add'
import {SearchIcon} from '@sanity/icons/Search'
import {type Meta, type StoryObj} from '@storybook/react-vite'
import {type ReactNode} from 'react'

import {Card} from '../../layout'
import {KitSchemes} from '../../theme/__tests__/KitStory'
import {
  Button,
  type ButtonMode,
  type ButtonTone,
  Checkbox,
  IconButton,
  PressArea,
  Radio,
  Select,
  Switch,
  TextArea,
  TextInput,
} from '../index'
import {field, heading, row, rowLabel, scheme, section} from './Controls.stories.css'

const MODES: ButtonMode[] = ['default', 'ghost', 'bleed']
const TONES: ButtonTone[] = ['default', 'primary', 'positive', 'caution', 'critical', 'suggest']

/** Renders its children under a `KitProvider` of the light and of the dark color scheme */
function BothSchemes(props: {children: ReactNode}) {
  return (
    <KitSchemes>
      <div className={scheme}>{props.children}</div>
    </KitSchemes>
  )
}

function Row(props: {label: string; children: ReactNode}) {
  return (
    <div className={row}>
      <span className={rowLabel}>{props.label}</span>
      {props.children}
    </div>
  )
}

const meta = {
  title: 'UI kit/Controls',
  parameters: {layout: 'fullscreen'},
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** Every mode and tone in its enabled, hovered, selected, disabled and loading state */
export const Buttons: Story = {
  render: () => (
    <BothSchemes>
      {MODES.map((mode) => (
        <section key={mode} className={section}>
          <h3 className={heading}>mode: {mode}</h3>
          {TONES.map((tone) => (
            <Row key={tone} label={tone}>
              <Button mode={mode} tone={tone} text="Enabled" />
              <Button mode={mode} tone={tone} text="Hovered" data-hovered="" />
              <Button mode={mode} tone={tone} text="Selected" selected />
              <Button mode={mode} tone={tone} text="Disabled" disabled />
              <Button mode={mode} tone={tone} text="Loading" loading />
              <Button mode={mode} tone={tone} icon={AddIcon} text="Icon" />
              <Button mode={mode} tone={tone} icon={AddIcon} aria-label="Icon only" />
            </Row>
          ))}
        </section>
      ))}
    </BothSchemes>
  ),
}

const CARD_TONES = ['default', 'transparent', 'primary', 'positive', 'caution', 'critical'] as const

/**
 * A button with no tone of its own takes the tone of the card it is in: ghost, bleed and solid, enabled,
 * disabled and selected, and a label that is longer than the button can be
 */
export const ButtonsOnSurfaces: Story = {
  render: () => (
    <BothSchemes>
      {CARD_TONES.map((tone) => (
        <Card key={tone} padding={3} radius={2} tone={tone}>
          <Row label={tone}>
            {MODES.map((mode) => (
              <span key={mode} className={row}>
                <Button mode={mode} text={mode} />
                <Button mode={mode} text="Disabled" disabled />
                <Button mode={mode} text="Selected" selected />
              </span>
            ))}
            <span style={{width: 120}}>
              <Button mode="bleed" style={{maxWidth: '100%'}} text="A label that is far too long" />
            </span>
          </Row>
        </Card>
      ))}
    </BothSchemes>
  ),
}

/** Font sizes, padding, radius, fill width, icon sides and the ui5 levels, densities and IconButton */
export const ButtonVariants: Story = {
  render: () => (
    <BothSchemes>
      <section className={section}>
        <h3 className={heading}>v4: fontSize, padding, radius, width, icons</h3>
        <Row label="fontSize">
          {[0, 1, 2, 3, 4].map((size) => (
            <Button key={size} fontSize={size} text={`Size ${size}`} mode="ghost" icon={AddIcon} />
          ))}
        </Row>
        <Row label="padding">
          {[0, 1, 2, 3, 4].map((padding) => (
            <Button key={padding} padding={padding} text={`Pad ${padding}`} mode="ghost" />
          ))}
        </Row>
        <Row label="radius">
          {([0, 1, 2, 3, 'full'] as const).map((radius) => (
            <Button key={radius} radius={radius} text={`Radius ${radius}`} tone="primary" />
          ))}
        </Row>
        <Row label="icons">
          <Button text="Start" icon={AddIcon} mode="ghost" />
          <Button text="End" iconRight={AddIcon} mode="ghost" />
          <Button text="Both" icon={AddIcon} iconRight={AddIcon} mode="ghost" />
          <Button text="Muted" muted mode="bleed" />
          <Button text="Regular weight" textWeight="regular" mode="bleed" />
        </Row>
        <div className={field}>
          <Button width="fill" text="Fill" tone="primary" />
          <br />
          <Button width="fill" text="Fill, flex-start" justify="flex-start" mode="ghost" />
          <br />
          <Button
            width="fill"
            text="Fill, space-between"
            justify="space-between"
            mode="ghost"
            iconRight={AddIcon}
          />
        </div>
      </section>
      <section className={section}>
        <h3 className={heading}>ui5: level, tone, density, IconButton, PressArea</h3>
        {(['neutral', 'critical'] as const).map((tone) => (
          <Row key={tone} label={tone}>
            {(['primary', 'secondary', 'tertiary'] as const).map((level) => (
              <Button key={level} level={level} tone={tone} text={level} iconStart={AddIcon} />
            ))}
            <Button level="secondary" tone={tone} density="loose" text="loose" />
            <Button level="tertiary" tone={tone} text="Disabled" disabled />
            <Button level="primary" tone={tone} text="Selected" selected />
            <Button level="secondary" tone={tone} text="Loading" loading />
          </Row>
        ))}
        <Row label="IconButton">
          {(['primary', 'secondary', 'tertiary'] as const).map((level) => (
            <IconButton key={level} level={level} icon={AddIcon} aria-label={level} />
          ))}
          <IconButton level="tertiary" tone="critical" icon={AddIcon} aria-label="critical" />
          <IconButton level="secondary" density="loose" icon={AddIcon} aria-label="loose" />
          <IconButton level="tertiary" icon={AddIcon} aria-label="disabled" disabled />
        </Row>
        <Row label="PressArea">
          <PressArea type="button" aria-label="Press area">
            Press area, inherits the text
          </PressArea>
        </Row>
      </section>
    </BothSchemes>
  ),
}

/** TextInput and TextArea: enabled, filled, invalid, read-only, disabled, icons, clear, affixes */
export const TextFields: Story = {
  render: () => (
    <BothSchemes>
      <section className={section}>
        <h3 className={heading}>TextInput</h3>
        <Row label="enabled">
          <TextInput aria-label="Enabled" placeholder="Placeholder" />
        </Row>
        <Row label="filled">
          <TextInput aria-label="Filled" defaultValue="Some value" />
        </Row>
        <Row label="invalid">
          <TextInput aria-label="Invalid" defaultValue="Wrong" customValidity="Not allowed" />
        </Row>
        <Row label="read-only">
          <TextInput aria-label="Read-only" defaultValue="Read only" readOnly />
        </Row>
        <Row label="disabled">
          <TextInput aria-label="Disabled" defaultValue="Disabled" disabled />
        </Row>
        <Row label="invalid + disabled">
          <TextInput
            aria-label="Invalid disabled"
            defaultValue="Wrong"
            customValidity="No"
            disabled
          />
        </Row>
        <Row label="icon">
          <TextInput aria-label="Icon" icon={SearchIcon} placeholder="Search" />
        </Row>
        <Row label="iconRight">
          <TextInput aria-label="Icon right" iconRight={SearchIcon} placeholder="Search" />
        </Row>
        <Row label="clear button">
          <TextInput
            aria-label="Clear"
            icon={SearchIcon}
            defaultValue="Clearable"
            clearButton
            onClear={() => {}}
          />
        </Row>
        <Row label="prefix + suffix">
          <TextInput
            aria-label="Affixes"
            defaultValue="sanity"
            prefix={<span style={{padding: '8px 12px'}}>https://</span>}
            suffix={<span style={{padding: '8px 12px'}}>.sanity.studio</span>}
          />
        </Row>
        <Row label="no border">
          <TextInput aria-label="No border" border={false} defaultValue="Borderless" />
        </Row>
        {([0, 1, 2, 3, 4] as const).map((size) => (
          <Row key={size} label={`fontSize ${size}`}>
            <TextInput
              aria-label={`Size ${size}`}
              fontSize={size}
              padding={size < 2 ? 2 : 3}
              defaultValue="Text"
              radius={size}
            />
          </Row>
        ))}
      </section>
      <section className={section}>
        <h3 className={heading}>TextArea and Select</h3>
        <Row label="TextArea">
          <TextArea aria-label="Area" rows={3} defaultValue={'Line one\nLine two'} />
        </Row>
        <Row label="invalid">
          <TextArea aria-label="Area invalid" rows={2} customValidity="Bad" defaultValue="Oops" />
        </Row>
        <Row label="disabled">
          <TextArea aria-label="Area disabled" rows={2} disabled defaultValue="Disabled" />
        </Row>
        <Row label="Select">
          <div className={field}>
            <Select aria-label="Select" defaultValue="b">
              <option value="a">Option A</option>
              <option value="b">Option B</option>
            </Select>
          </div>
        </Row>
        <Row label="read-only">
          <div className={field}>
            <Select aria-label="Select read-only" readOnly defaultValue="b">
              <option value="b">Option B</option>
            </Select>
          </div>
        </Row>
        <Row label="disabled">
          <div className={field}>
            <Select aria-label="Select disabled" disabled defaultValue="b">
              <option value="b">Option B</option>
            </Select>
          </div>
        </Row>
        <Row label="fontSize 1">
          <div className={field}>
            <Select aria-label="Select small" fontSize={1} padding={2} defaultValue="b">
              <option value="b">Option B</option>
            </Select>
          </div>
        </Row>
      </section>
    </BothSchemes>
  ),
}

/** The text input focused, to show its focus ring */
export const TextInputFocused: Story = {
  render: () => (
    <BothSchemes>
      <div className={field}>
        <TextInput aria-label="Focused" defaultValue="Focused input" />
      </div>
      <div className={field}>
        <TextInput aria-label="Focused invalid" defaultValue="Invalid" customValidity="No" />
      </div>
    </BothSchemes>
  ),
  play: ({canvasElement}) => {
    canvasElement
      .querySelector<HTMLInputElement>('[data-testid="scheme-light"] input[aria-label="Focused"]')
      ?.focus()
  },
}

/** Checkbox, Radio and Switch in every state */
export const Toggles: Story = {
  render: () => (
    <BothSchemes>
      <section className={section}>
        <h3 className={heading}>Checkbox</h3>
        <Row label="unchecked">
          <Checkbox aria-label="Unchecked" />
        </Row>
        <Row label="checked">
          <Checkbox aria-label="Checked" defaultChecked />
        </Row>
        <Row label="indeterminate">
          <Checkbox aria-label="Indeterminate" indeterminate />
        </Row>
        <Row label="invalid">
          <Checkbox aria-label="Invalid" customValidity="No" />
          <Checkbox aria-label="Invalid checked" customValidity="No" defaultChecked />
        </Row>
        <Row label="read-only">
          <Checkbox aria-label="Read-only" readOnly />
          <Checkbox aria-label="Read-only checked" readOnly defaultChecked />
        </Row>
        <Row label="disabled">
          <Checkbox aria-label="Disabled" disabled />
          <Checkbox aria-label="Disabled checked" disabled defaultChecked />
        </Row>
      </section>
      <section className={section}>
        <h3 className={heading}>Radio</h3>
        <Row label="unchecked">
          <Radio aria-label="Unchecked" />
        </Row>
        <Row label="checked">
          <Radio aria-label="Checked" defaultChecked />
        </Row>
        <Row label="invalid">
          <Radio aria-label="Invalid" customValidity="No" />
          <Radio aria-label="Invalid checked" customValidity="No" defaultChecked />
        </Row>
        <Row label="read-only">
          <Radio aria-label="Read-only" readOnly />
          <Radio aria-label="Read-only checked" readOnly defaultChecked />
        </Row>
        <Row label="disabled">
          <Radio aria-label="Disabled" disabled />
          <Radio aria-label="Disabled checked" disabled defaultChecked />
        </Row>
      </section>
      <section className={section}>
        <h3 className={heading}>Switch</h3>
        <Row label="off">
          <Switch aria-label="Off" />
        </Row>
        <Row label="on">
          <Switch aria-label="On" defaultChecked />
        </Row>
        <Row label="indeterminate">
          <Switch aria-label="Indeterminate" indeterminate onChange={() => {}} />
        </Row>
        <Row label="read-only">
          <Switch aria-label="Read-only" readOnly />
          <Switch aria-label="Read-only on" readOnly defaultChecked />
        </Row>
        <Row label="disabled">
          <Switch aria-label="Disabled" disabled />
          <Switch aria-label="Disabled on" disabled defaultChecked />
        </Row>
      </section>
    </BothSchemes>
  ),
}
