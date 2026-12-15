import {type Context, type ReactNode, use, useCallback, useEffect, useMemo, useReducer} from 'react'
import {ThemeContext} from 'styled-components'

/** The key `@sanity/ui` v4 creates its layer context under, on the global scope */
const LEGACY_LAYER_CONTEXT = Symbol.for('@sanity/ui/context/layer')

interface LegacyLayerContextValue {
  version: 0
  isTopLayer: boolean
  level: number
  registerChild: (level?: number) => () => void
  size: number
  zIndex: number
}

interface LayerState {
  childLayers: Map<number, number>
  childrenWithoutLevel: number
}

type LayerAction = {type: 'child/register' | 'child/unregister'; level: number | undefined}

const INITIAL_STATE: LayerState = {childLayers: new Map(), childrenWithoutLevel: 0}

/** The registry of child layers of `@sanity/ui` v4's `LayerProvider` */
function layerReducer(state: LayerState, action: LayerAction): LayerState {
  const {level} = action
  if (action.type === 'child/register') {
    if (level === undefined) return {...state, childrenWithoutLevel: state.childrenWithoutLevel + 1}
    const childLayers = new Map(state.childLayers)
    childLayers.set(level, (childLayers.get(level) ?? 0) + 1)
    return {...state, childLayers}
  }
  if (level === undefined) return {...state, childrenWithoutLevel: state.childrenWithoutLevel - 1}
  const childLayers = new Map(state.childLayers)
  const count = childLayers.get(level) ?? 0
  if (count === 1) {
    childLayers.delete(level)
  } else {
    childLayers.set(level, count - 1)
  }
  return {...state, childLayers}
}

function isLegacyLayerValue(value: unknown): value is LegacyLayerContextValue {
  return (
    typeof value === 'object' &&
    value !== null &&
    'version' in value &&
    value.version === 0 &&
    'registerChild' in value
  )
}

function getLegacyLayerContext(): Context<unknown> | undefined {
  // `@sanity/ui` creates the context when it is evaluated, which it has been when a v4
  // `ThemeProvider` is mounted
  return (globalThis as Record<symbol, Context<unknown> | undefined>)[LEGACY_LAYER_CONTEXT]
}

/**
 * The `@sanity/ui` v4 layer around this point, if there is one: a kit layer inside a v4 dialog of a
 * plugin stacks on that dialog's z-index, not only on the kit layers above it.
 *
 * @internal
 */
export function useLegacyParentLayer(): {level: number; zIndex: number} | null {
  const context = getLegacyLayerContext()
  // `use` may be called conditionally; the context exists for the life of the page once it does
  const value = context ? use(context) : null
  return isLegacyLayerValue(value) ? value : null
}

/**
 * Transitional, until the `@sanity/ui` v4 providers leave the studio root: what is below a kit layer
 * gets the same layer from `useLayer()` of `@sanity/ui` v4, so that a v4 `Popover` in a pane, a
 * dialog or a menu of the kit (a custom input of a plugin, say) stacks above it instead of at the
 * z-index of the v4 root. It adds no layer where there is no v4 `ThemeProvider` above.
 *
 * It provides the context value of v4's `LayerProvider` itself, from the z-index and level the kit
 * layer has resolved, rather than rendering that provider: v4's registers with its parent as soon as
 * it mounts and subscribes to the media queries once per instance, which every closed tooltip would
 * pay for. The bridge registers with the v4 layer above only while the kit layer is `active`, so a
 * v4 dialog around kit content stays the top layer until a kit popover opens in it.
 *
 * Only a v4 layer opened in a kit layer registers with the bridge: the kit does not count it, so
 * Escape still reaches the kit layer first.
 */
export function LegacyLayerBridge(props: {
  active: boolean
  children?: ReactNode
  level: number
  zIndex: number
}): React.JSX.Element {
  const {children} = props
  const hasLegacyTheme = Boolean(use(ThemeContext))
  const context = getLegacyLayerContext()

  if (!hasLegacyTheme || !context) return <>{children}</>

  return (
    <ProvidedLegacyLayer {...props} context={context}>
      {children}
    </ProvidedLegacyLayer>
  )
}

function ProvidedLegacyLayer(props: {
  active: boolean
  children?: ReactNode
  context: Context<unknown>
  level: number
  zIndex: number
}): React.JSX.Element {
  const {active, children, context, level, zIndex} = props
  const parent = use(context)
  const parentRegisterChild = isLegacyLayerValue(parent) ? parent.registerChild : undefined

  const [{childLayers, childrenWithoutLevel}, dispatch] = useReducer(layerReducer, INITIAL_STATE)
  const size = childLayers.size + childrenWithoutLevel

  const registerChild = useCallback(
    (childLevel?: number) => {
      const disposeParent = parentRegisterChild?.(childLevel)
      dispatch({type: 'child/register', level: childLevel})
      return () => {
        dispatch({type: 'child/unregister', level: childLevel})
        disposeParent?.()
      }
    },
    [parentRegisterChild],
  )

  useEffect(
    () => (active ? parentRegisterChild?.(level) : undefined),
    [active, level, parentRegisterChild],
  )

  const value = useMemo<LegacyLayerContextValue>(
    () => ({version: 0, isTopLayer: size === 0, level, registerChild, size, zIndex}),
    [level, registerChild, size, zIndex],
  )

  return <context.Provider value={value}>{children}</context.Provider>
}
