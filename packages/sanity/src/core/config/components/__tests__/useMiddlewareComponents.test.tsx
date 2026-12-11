import {type SanityClient} from '@sanity/client'
import {act, render, type RenderResult, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {
  type ComponentType,
  isValidElement,
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useState,
} from 'react'
import {describe, expect, it} from 'vitest'

import {createMockSanityClient} from '../../../../../test/mocks/mockSanityClient'
import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {type ItemProps} from '../../../form/types/itemProps'
import {type PluginOptions, type SingleWorkspace} from '../../types'
import {createRenderDefault} from '../createRenderDefault'
import {useMiddlewareComponents} from '../useMiddlewareComponents'

interface LabelProps {
  label: string
}

interface LabelMiddlewareProps extends LabelProps {
  renderDefault: (props: LabelProps) => React.JSX.Element
}

function DefaultComponent({label}: LabelProps) {
  return <span data-testid="default">default:{label}</span>
}

function WrappingMiddleware(props: LabelMiddlewareProps) {
  return <span data-testid="middleware">middleware({props.renderDefault(props)})</span>
}

function pickItem(plugin: PluginOptions) {
  return plugin.form?.components?.item as unknown as ComponentType<LabelProps>
}

function Harness({label}: LabelProps) {
  const Component = useMiddlewareComponents({defaultComponent: DefaultComponent, pick: pickItem})
  // oxlint-disable-next-line react/static-components -- this is intentional and how the middleware components has to work
  return <Component label={label} />
}

async function renderHarness(item?: ComponentType<LabelMiddlewareProps>) {
  const config: Partial<SingleWorkspace> = {
    name: 'default',
    projectId: 'test',
    dataset: 'test',
    schema: {types: []},
  }
  if (item) {
    config.form = {components: {item: item as unknown as ComponentType<ItemProps>}}
  }
  const TestProvider = await createTestProvider({
    client: createMockSanityClient() as unknown as SanityClient,
    config,
  })

  let view!: RenderResult
  // oxlint-disable-next-line testing-library/no-unnecessary-act -- a lazy middleware suspends during mount, and React only resumes work that suspended inside an awaited async `act`
  await act(async () => {
    view = render(
      <TestProvider>
        <Suspense fallback={<div data-testid="site-fallback" />}>
          <Harness label="x" />
        </Suspense>
      </TestProvider>,
    )
  })
  return view
}

describe('useMiddlewareComponents', () => {
  it('renders the default component without touching the ancestor boundary', async () => {
    await renderHarness()

    expect(screen.getByTestId('default')).toHaveTextContent('default:x')
    expect(screen.queryByTestId('site-fallback')).not.toBeInTheDocument()
  })

  it('suspends to the ancestor boundary while a lazy middleware loads', async () => {
    let resolveMiddleware!: (component: ComponentType<LabelMiddlewareProps>) => void
    const LazyMiddleware = lazy(
      () =>
        new Promise<{default: ComponentType<LabelMiddlewareProps>}>((resolve) => {
          resolveMiddleware = (component) => resolve({default: component})
        }),
    )

    const {container} = await renderHarness(LazyMiddleware)

    expect(screen.getByTestId('site-fallback')).toBeInTheDocument()
    expect(container.querySelector('[data-ui="Skeleton"]')).toBeNull()
    expect(screen.queryByTestId('default')).not.toBeInTheDocument()

    await act(async () => {
      resolveMiddleware(WrappingMiddleware)
    })

    expect(screen.getByTestId('middleware')).toHaveTextContent('middleware(default:x)')
    expect(screen.queryByTestId('site-fallback')).not.toBeInTheDocument()
  })

  it('keeps renderDefault identity stable across re-renders and does not remount the default component', async () => {
    const user = userEvent.setup()
    const seenRenderDefaults: Array<(props: LabelProps) => React.JSX.Element> = []
    let defaultMountCount = 0

    function StatefulDefault({label}: LabelProps) {
      const [instanceId] = useState(() => Math.random())
      useEffect(() => {
        defaultMountCount += 1
        return () => undefined
      }, [])
      return (
        <span data-testid="stateful-default">
          {label}:{instanceId}
        </span>
      )
    }

    function MemoizedMiddleware(props: LabelMiddlewareProps) {
      seenRenderDefaults.push(props.renderDefault)
      const [tick, setTick] = useState(0)
      const defaultElement = useMemo(() => props.renderDefault(props), [props])

      return (
        <div data-testid="compiled-middleware">
          {defaultElement}
          <button data-testid="middleware-tick" onClick={() => setTick((n) => n + 1)} type="button">
            {tick}
          </button>
        </div>
      )
    }

    function StatefulHarness({label}: LabelProps) {
      const Component = useMiddlewareComponents({
        defaultComponent: StatefulDefault,
        pick: pickItem,
      })
      // oxlint-disable-next-line react/static-components -- this is intentional and how the middleware components has to work
      return <Component label={label} />
    }

    const TestProvider = await createTestProvider({
      client: createMockSanityClient() as unknown as SanityClient,
      config: {
        name: 'default',
        projectId: 'test',
        dataset: 'test',
        schema: {types: []},
        form: {
          components: {
            item: MemoizedMiddleware as unknown as ComponentType<ItemProps>,
          },
        },
      },
    })

    const {rerender} = render(
      <TestProvider>
        <StatefulHarness label="first" />
      </TestProvider>,
    )

    const initialText = screen.getByTestId('stateful-default').textContent
    expect(initialText).toMatch(/^first:/)
    expect(defaultMountCount).toBe(1)

    await user.click(screen.getByTestId('middleware-tick'))
    expect(screen.getByTestId('middleware-tick')).toHaveTextContent('1')
    expect(defaultMountCount).toBe(1)

    rerender(
      <TestProvider>
        <StatefulHarness label="second" />
      </TestProvider>,
    )
    expect(screen.getByTestId('stateful-default').textContent).toBe(
      initialText?.replace(/^first:/, 'second:'),
    )
    expect(defaultMountCount).toBe(1)
    expect(seenRenderDefaults.length).toBeGreaterThanOrEqual(3)
    expect(new Set(seenRenderDefaults).size).toBe(1)
  })
})

describe('createRenderDefault', () => {
  it('returns a React element of the wrapped component instead of invoking it inline', () => {
    const renderDefault = createRenderDefault(DefaultComponent)
    const element = renderDefault({label: 'hello'})

    expect(isValidElement(element)).toBe(true)
    expect(element.type).toBe(DefaultComponent)
    expect(element.props).toEqual({label: 'hello'})
  })
})
