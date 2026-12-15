import {type Meta, type StoryObj} from '@storybook/react-vite'
import {userEvent, within} from 'storybook/test'

import {Dialog, Popover, Tooltip, TooltipDelayGroupProvider} from '..'
import {KitSurface} from '../../theme/__tests__/KitStory'
import {content, muted, row, trigger} from './StoryFrame.css'

/**
 * The popups of the Studio UI kit, built on Base UI: `Popover`, `Tooltip` and `Dialog`. Each
 * state is shown in the light and the dark scheme. A popover and a tooltip opened in a dialog
 * stack above it, and a popover opened in a popover stacks above the first.
 */
const meta = {
  title: 'UI Kit/Overlays',
  parameters: {chromatic: {delay: 300}},
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

function PopoverContent() {
  return (
    <div className={content}>
      <div>Popover content</div>
      <div className={muted}>It sits on its own layer.</div>
    </div>
  )
}

function OpenPopover(props: {scheme: 'light' | 'dark'; arrow?: boolean}) {
  return (
    <KitSurface minHeight={520} scheme={props.scheme}>
      <div className={row} style={{minHeight: 260, justifyContent: 'center'}}>
        <Popover arrow={props.arrow} content={<PopoverContent />} open placement="bottom" portal>
          <button className={trigger} type="button">
            Reference
          </button>
        </Popover>
      </div>
    </KitSurface>
  )
}

export const PopoverLight: Story = {render: () => <OpenPopover scheme="light" />}
export const PopoverDark: Story = {render: () => <OpenPopover scheme="dark" />}
export const PopoverWithArrow: Story = {render: () => <OpenPopover arrow scheme="light" />}

function PlacementGrid(props: {scheme: 'light' | 'dark'}) {
  return (
    <KitSurface minHeight={520} scheme={props.scheme}>
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 96, padding: 96}}>
        {(['top', 'right', 'bottom', 'left'] as const).map((placement) => (
          <div key={placement} style={{display: 'flex', justifyContent: 'center'}}>
            <Popover
              content={<div className={content}>{placement}</div>}
              open
              padding={0}
              placement={placement}
              portal
            >
              <button className={trigger} type="button">
                {placement}
              </button>
            </Popover>
          </div>
        ))}
      </div>
    </KitSurface>
  )
}

/**
 * A popover takes the first placement that fits: `right-start` is asked for next to the right edge, and
 * falls back to the `bottom-end` it was given (left), or to the opposite side by default (right)
 */
function FallbackGrid(props: {scheme: 'light' | 'dark'}) {
  return (
    <KitSurface minHeight={420} scheme={props.scheme}>
      <div style={{display: 'flex', justifyContent: 'flex-end', gap: 24, padding: 48}}>
        <Popover
          content={<div className={content}>bottom-end</div>}
          fallbackPlacements={['bottom-end']}
          open
          padding={0}
          placement="right-start"
          portal
        >
          <button className={trigger} type="button">
            fallbackPlacements
          </button>
        </Popover>
        <Popover
          content={<div className={content}>left-start</div>}
          open
          padding={0}
          placement="bottom-start"
          portal
        >
          <button className={trigger} type="button">
            default fallbacks
          </button>
        </Popover>
      </div>
    </KitSurface>
  )
}

export const PopoverFallbackPlacements: Story = {render: () => <FallbackGrid scheme="light" />}

export const PopoverPlacements: Story = {render: () => <PlacementGrid scheme="light" />}

function NestedPopovers(props: {scheme: 'light' | 'dark'}) {
  return (
    <KitSurface minHeight={520} scheme={props.scheme}>
      <div
        style={{
          minHeight: 280,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-start',
        }}
      >
        <Popover
          content={
            <div className={content} style={{width: 200}}>
              <Popover
                content={<div className={content}>Opened in a popover</div>}
                open
                placement="right"
                portal
              >
                <button className={trigger} type="button">
                  Inner reference
                </button>
              </Popover>
            </div>
          }
          open
          portal
        >
          <button className={trigger} type="button">
            Outer reference
          </button>
        </Popover>
      </div>
    </KitSurface>
  )
}

export const PopoverInPopoverLight: Story = {render: () => <NestedPopovers scheme="light" />}
export const PopoverInPopoverDark: Story = {render: () => <NestedPopovers scheme="dark" />}

function TooltipStory(props: {scheme: 'light' | 'dark'}) {
  return (
    <KitSurface minHeight={520} scheme={props.scheme}>
      <div className={row} style={{minHeight: 200, justifyContent: 'center'}}>
        <TooltipDelayGroupProvider delay={{open: 0, close: 0}}>
          <Tooltip content="Tooltip content" portal>
            <button className={trigger} type="button">
              Hover me
            </button>
          </Tooltip>
        </TooltipDelayGroupProvider>
      </div>
    </KitSurface>
  )
}

async function hoverFirstButton(canvasElement: HTMLElement) {
  await userEvent.hover(within(canvasElement).getByRole('button', {name: 'Hover me'}))
}

export const TooltipLight: Story = {
  render: () => <TooltipStory scheme="light" />,
  play: ({canvasElement}) => hoverFirstButton(canvasElement),
}
export const TooltipDark: Story = {
  render: () => <TooltipStory scheme="dark" />,
  play: ({canvasElement}) => hoverFirstButton(canvasElement),
}

function DialogStory(props: {scheme: 'light' | 'dark'; withPopups?: boolean}) {
  return (
    <KitSurface minHeight={520} scheme={props.scheme}>
      <Dialog
        footer={
          <div className={row} style={{justifyContent: 'flex-end', padding: 12}}>
            <button className={trigger} type="button">
              Cancel
            </button>
            <button className={trigger} type="button">
              Confirm
            </button>
          </div>
        }
        header="Dialog header"
        id={`dialog-${props.scheme}`}
        onClose={() => {}}
        width={1}
      >
        <div style={{padding: 20, minHeight: 120}}>
          <p style={{margin: 0}}>The dialog's content.</p>
          {props.withPopups ? (
            <div className={row} style={{marginTop: 16}}>
              <Popover content={<PopoverContent />} open placement="bottom-start" portal>
                <button className={trigger} type="button">
                  Popover reference
                </button>
              </Popover>
              <Tooltip content="Tooltip in a dialog" portal>
                <button className={trigger} type="button">
                  Hover me
                </button>
              </Tooltip>
            </div>
          ) : null}
        </div>
      </Dialog>
    </KitSurface>
  )
}

export const DialogLight: Story = {render: () => <DialogStory scheme="light" />}
export const DialogDark: Story = {render: () => <DialogStory scheme="dark" />}

export const DialogWithPopupsLight: Story = {
  render: () => <DialogStory scheme="light" withPopups />,
  play: ({canvasElement}) => hoverFirstButton(canvasElement.ownerDocument.body),
}
export const DialogWithPopupsDark: Story = {
  render: () => <DialogStory scheme="dark" withPopups />,
  play: ({canvasElement}) => hoverFirstButton(canvasElement.ownerDocument.body),
}
