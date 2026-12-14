import {type Meta, type StoryObj} from '@storybook/react-vite'
import {useEffect} from 'react'

import {type ToastParams, ToastProvider, useToast} from '..'
import {buttons, canvas} from './ToastStory.css'

const ALL_STATUSES: ToastParams[] = [
  {
    id: 'info',
    status: 'info',
    title: 'Changes saved',
    description: 'Your draft was saved a moment ago.',
    closable: true,
    duration: Infinity,
  },
  {
    id: 'success',
    status: 'success',
    title: 'Document published',
    description: 'The latest version is live.',
    closable: true,
    duration: Infinity,
  },
  {
    id: 'warning',
    status: 'warning',
    title: 'Slow connection',
    description: 'Changes may take longer to sync.',
    closable: true,
    duration: Infinity,
  },
  {
    id: 'error',
    status: 'error',
    title: 'Could not publish',
    description: 'The document has validation errors.',
    closable: true,
    duration: Infinity,
  },
]

const COUNTING_DOWN: ToastParams[] = [
  {id: 'info', status: 'info', title: 'Counting down, no description', duration: 600_000},
  {
    id: 'success',
    status: 'success',
    title: 'Counting down and closable',
    description: 'The bar at the bottom runs for the duration of the toast.',
    closable: true,
    duration: 600_000,
  },
]

function PushToasts(props: {toasts: ToastParams[]}) {
  const {push} = useToast()
  useEffect(() => {
    for (const params of props.toasts) push(params)
  }, [props.toasts, push])
  return null
}

const STATUSES = ['info', 'success', 'warning', 'error'] as const

function PushButtons() {
  const {push} = useToast()
  return (
    <div className={buttons}>
      {STATUSES.map((status) => (
        <button
          key={status}
          onClick={() =>
            push({
              status,
              title: `A ${status} toast`,
              description: 'It closes by itself after 5 seconds, or with the button.',
              closable: true,
            })
          }
          type="button"
        >
          Push {status}
        </button>
      ))}
      <button
        onClick={() => push({id: 'same', title: `Pushed with an id, ${Date.now()}`})}
        type="button"
      >
        Push with the same id
      </button>
    </div>
  )
}

function Showcase(props: {scheme: 'light' | 'dark'; toasts: ToastParams[]}) {
  return (
    <div className={canvas} data-scheme={props.scheme} style={{colorScheme: props.scheme}}>
      <ToastProvider paddingY={7}>
        The toasts are pinned to the bottom right of the window.
        <PushToasts toasts={props.toasts} />
      </ToastProvider>
    </div>
  )
}

/**
 * The toast of the Studio UI kit, on Base UI Toast. `useToast().push()` takes the v4 params: the
 * `status` picks the colours, `closable` adds a close button, and a finite `duration` (5 seconds
 * unless set) draws the countdown bar and closes the toast; `Infinity` keeps it open.
 */
const meta = {
  title: 'UI Kit/Toast',
  component: ToastProvider,
  parameters: {
    layout: 'fullscreen',
    chromatic: {delay: 600},
  },
} satisfies Meta<typeof ToastProvider>

export default meta
type Story = StoryObj<typeof meta>

/** Every status, in the light scheme. */
export const Light: Story = {
  render: () => <Showcase scheme="light" toasts={ALL_STATUSES} />,
}

/** Every status, in the dark scheme. */
export const Dark: Story = {
  render: () => <Showcase scheme="dark" toasts={ALL_STATUSES} />,
}

/** Toasts with a duration draw a bar that fills while they are open. */
export const CountingDown: Story = {
  render: () => <Showcase scheme="light" toasts={COUNTING_DOWN} />,
}

/** Push toasts yourself: the default duration is 5 seconds, and pushing an `id` again updates its toast. */
export const Playground: Story = {
  render: () => (
    <div className={canvas} data-scheme="light" style={{colorScheme: 'light'}}>
      <ToastProvider paddingY={7}>
        <PushButtons />
      </ToastProvider>
    </div>
  ),
}
