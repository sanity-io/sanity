import {
  createContext,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
  use,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import {type VisionPanel} from '../store/types'
import {useVisionActor, type VisionLayout} from '../store/VisionActorContext'
import {isPanelExpanded} from '../store/visionMachine'
import {type BottomPanelState} from './SplitWithBottomPanel'

/** Collapsed, so the result gets the whole column until a tab is picked */
const INITIAL_RESPONSE_PANEL: BottomPanelState = {
  activeTabId: 'response',
  collapsed: true,
  bottomSizes: {},
}

/** The request pane's size along the split, dragged per layout */
export type SplitSizes = Partial<Record<VisionLayout, number>>

interface BottomPanelValue {
  state: BottomPanelState
  setState: Dispatch<SetStateAction<BottomPanelState>>
}

/** The params section under the query: its height dragged per layout */
interface ParamsSectionValue {
  sizes: Partial<Record<VisionLayout, number>>
  setSizes: Dispatch<SetStateAction<Partial<Record<VisionLayout, number>>>>
}

interface QueryTabLayoutContextValue {
  request: BottomPanelValue
  response: BottomPanelValue
  params: ParamsSectionValue
  splitSizes: SplitSizes
  setSplitSizes: Dispatch<SetStateAction<SplitSizes>>
  /** Whether the split holds equal halves, in every layout, until it is dragged off them */
  splitSnapped: boolean
  setSplitSnapped: Dispatch<SetStateAction<boolean>>
}

const QueryTabLayoutContext = createContext<QueryTabLayoutContextValue | null>(null)

/**
 * How the query tab is laid out: the request and response split, the params section's height
 * under the query, and each column's bottom panel (its open tab, whether it is collapsed, its height). Held
 * above the query tab, which remounts with each query tab, so switching or opening a tab keeps
 * the layout instead of snapping back to the defaults.
 */
export function QueryTabLayoutProvider({children}: {children: ReactNode}) {
  const actorRef = useVisionActor()
  // The collapsed flag is held as React state, so collapsing and expanding can animate as a
  // transition; the stored flag in the machine seeds it and follows it
  const [requestState, setRequestState] = useState<BottomPanelState>(() => ({
    activeTabId: 'options',
    collapsed: !isPanelExpanded(actorRef.getSnapshot(), 'request'),
    bottomSizes: {},
  }))
  const [responseState, setResponseState] = useState<BottomPanelState>(INITIAL_RESPONSE_PANEL)
  const [paramsSizes, setParamsSizes] = useState<ParamsSectionValue['sizes']>({})
  useStoredCollapsed('request', requestState.collapsed, setRequestState)
  const [splitSizes, setSplitSizes] = useState<SplitSizes>({})
  const [splitSnapped, setSplitSnapped] = useState(false)
  const value = useMemo(
    (): QueryTabLayoutContextValue => ({
      request: {state: requestState, setState: setRequestState},
      response: {state: responseState, setState: setResponseState},
      params: {sizes: paramsSizes, setSizes: setParamsSizes},
      splitSizes,
      setSplitSizes,
      splitSnapped,
      setSplitSnapped,
    }),
    [paramsSizes, requestState, responseState, splitSizes, splitSnapped],
  )
  return <QueryTabLayoutContext value={value}>{children}</QueryTabLayoutContext>
}

/**
 * Keeps a panel's stored flag in step with its collapsed state, and the state with the stored
 * flag when that changes on its own: resetting Vision's stored state collapses the panel to its
 * default
 */
function useStoredCollapsed<State extends {collapsed: boolean}>(
  panel: VisionPanel,
  collapsed: boolean,
  setState: Dispatch<SetStateAction<State>>,
): void {
  const actorRef = useVisionActor()
  const storedExpanded = useRef(isPanelExpanded(actorRef.getSnapshot(), panel))
  useEffect(() => {
    if (storedExpanded.current !== collapsed) return
    storedExpanded.current = !collapsed
    if (isPanelExpanded(actorRef.getSnapshot(), panel) === collapsed) {
      actorRef.send({type: 'panel.toggle', panel})
    }
  }, [actorRef, collapsed, panel])
  useEffect(() => {
    const subscription = actorRef.subscribe((snapshot) => {
      const expanded = isPanelExpanded(snapshot, panel)
      if (expanded === storedExpanded.current) return
      storedExpanded.current = expanded
      setState((current) =>
        current.collapsed === !expanded ? current : {...current, collapsed: !expanded},
      )
    })
    return () => subscription.unsubscribe()
  }, [actorRef, panel, setState])
}

function useQueryTabLayout(): QueryTabLayoutContextValue {
  const value = use(QueryTabLayoutContext)
  if (!value) {
    throw new Error('Query tab layout hooks must be used within a QueryTabLayoutProvider')
  }
  return value
}

export function useRequestBottomPanel(): BottomPanelValue {
  return useQueryTabLayout().request
}

export function useResponseBottomPanel(): BottomPanelValue {
  return useQueryTabLayout().response
}

export function useParamsSection(): ParamsSectionValue {
  return useQueryTabLayout().params
}

export function useQueryTabSplitSizes(): Pick<
  QueryTabLayoutContextValue,
  'splitSizes' | 'setSplitSizes' | 'splitSnapped' | 'setSplitSnapped'
> {
  const {splitSizes, setSplitSizes, splitSnapped, setSplitSnapped} = useQueryTabLayout()
  return {splitSizes, setSplitSizes, splitSnapped, setSplitSnapped}
}
