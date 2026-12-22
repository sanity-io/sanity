import {
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
  type RefAttributes,
  use,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {PaneRouterContext} from 'sanity/_singletons'
import {type IntentJsonParams, type IntentParameters, IntentLink, useRouter} from 'sanity/router'

import {getPublishedId} from '../../core/util/draftUtils'
import {type DocumentEditorPaneRouterValue} from '../hooks/usePaneRouter'

/**
 * The params of the pane the editor renders in: the open inspector (`inspect`), the revisions the
 * history compares (`rev`, `since`), the focused field (`path`), the active view (`view`) and so on.
 *
 * @internal
 */
export type DocumentEditorParams = Record<string, string | undefined>

type ChildLinkProps = ComponentProps<DocumentEditorPaneRouterValue['ChildLink']>
type ReferenceChildLinkProps = ComponentProps<DocumentEditorPaneRouterValue['ReferenceChildLink']>
type ParameterizedLinkProps = ComponentProps<DocumentEditorPaneRouterValue['ParameterizedLink']>

const EMPTY_PARAMS: DocumentEditorParams = {}
const EMPTY_PANES: DocumentEditorPaneRouterValue['routerPanesState'] = []

function noop() {}

function withoutUndefined(params: DocumentEditorParams): DocumentEditorParams {
  return Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined))
}

/**
 * Opens a document the editor links to (an incoming reference, for one) with the `edit` intent, so
 * the studio picks the tool that handles it.
 */
function IntentChildLink(props: ChildLinkProps & RefAttributes<HTMLAnchorElement>) {
  const {ref, childId, childParameters, childPayload, children, ...rest} = props
  const intentParams = {...childParameters, id: getPublishedId(childId)}
  const params: IntentParameters =
    childPayload === undefined ? intentParams : [intentParams, childPayload as IntentJsonParams]

  return (
    <IntentLink {...rest} intent="edit" params={params} ref={ref}>
      {children}
    </IntentLink>
  )
}

function IntentReferenceChildLink(
  props: ReferenceChildLinkProps & RefAttributes<HTMLAnchorElement>,
) {
  const {ref, documentId, documentType, parentRefPath: _parentRefPath, template, ...rest} = props

  return (
    <IntentChildLink
      {...rest}
      childId={documentId}
      childParameters={{type: documentType, ...(template && {template: template.id})}}
      childPayload={template?.params}
      ref={ref}
    />
  )
}

/** Merges its params into the pane's params when clicked. */
function ParameterizedButton(props: ParameterizedLinkProps & RefAttributes<HTMLButtonElement>) {
  const {ref, children, params: linkParams, payload: _payload, ...rest} = props
  const {params, setParams} = use(PaneRouterContext)

  const handleClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      event.preventDefault()
      setParams({...params, ...linkParams})
    },
    [linkParams, params, setParams],
  )

  return (
    <button {...rest} onClick={handleClick} ref={ref} type="button">
      {children}
    </button>
  )
}

/** @internal */
export interface StandalonePaneParamsOptions {
  /** The params, when the tool controls them. */
  params?: DocumentEditorParams
  /** The params the editor starts with, when it keeps them itself. */
  defaultParams?: DocumentEditorParams
  /** Called with the next params whenever the editor sets them. */
  onParamsChange?: (params: DocumentEditorParams) => void
}

/**
 * The params of a pane that is not in a URL: controlled with `params` and `onParamsChange`, or kept
 * in state, starting from `defaultParams`.
 *
 * @internal
 */
export function useStandalonePaneParams(
  options: StandalonePaneParamsOptions,
): [DocumentEditorParams, (params: DocumentEditorParams) => void] {
  const {params: controlledParams, defaultParams = EMPTY_PARAMS, onParamsChange} = options
  const [uncontrolledParams, setUncontrolledParams] = useState(defaultParams)
  const isControlled = controlledParams !== undefined

  // `setParams` goes on the pane router context, so it keeps its identity when the callback changes.
  const onParamsChangeRef = useRef(onParamsChange)
  useLayoutEffect(() => {
    onParamsChangeRef.current = onParamsChange
  })

  const setParams = useCallback(
    (nextParams: DocumentEditorParams) => {
      const params = withoutUndefined(nextParams)
      if (!isControlled) setUncontrolledParams(params)
      onParamsChangeRef.current?.(params)
    },
    [isControlled],
  )

  return [isControlled ? controlledParams : uncontrolledParams, setParams]
}

/** @internal */
export interface StandalonePaneRouterProviderProps extends StandalonePaneParamsOptions {
  children?: ReactNode
  /** Called when the editor closes its pane, which it does after the document is deleted. */
  onClose?: () => void
}

/**
 * The pane router of an editor that is not in Structure. The pane's params are kept in memory, not
 * in the URL. Links to other documents use the `edit` intent, and what only makes sense between
 * panes (child panes, split panes, going back) does nothing.
 *
 * @internal
 */
export function StandalonePaneRouterProvider(props: StandalonePaneRouterProviderProps) {
  const {children, defaultParams, onClose, onParamsChange, params: paramsProp} = props
  const [params, setPaneParams] = useStandalonePaneParams({
    defaultParams,
    onParamsChange,
    params: paramsProp,
  })
  const {navigate, navigateIntent, resolvePathFromState, state: routerState} = useRouter()

  const onCloseRef = useRef(onClose)
  useLayoutEffect(() => {
    onCloseRef.current = onClose
  })

  const setParams: DocumentEditorPaneRouterValue['setParams'] = useCallback(
    (nextParams, stickyParams) => {
      setPaneParams(nextParams)
      if (stickyParams) navigate({stickyParams})
    },
    [navigate, setPaneParams],
  )

  const handleEditReference: DocumentEditorPaneRouterValue['handleEditReference'] = useCallback(
    ({id, template, type, version}) => {
      navigateIntent('edit', [
        {
          id: getPublishedId(id),
          type,
          template: template.id,
          ...(version && {version}),
        },
        template.params ?? {},
      ])
    },
    [navigateIntent],
  )

  // The params are not in the URL, so a path with other params is the current path.
  const createPathWithParams: DocumentEditorPaneRouterValue['createPathWithParams'] = useCallback(
    () => resolvePathFromState(routerState),
    [resolvePathFromState, routerState],
  )

  const value: DocumentEditorPaneRouterValue = useMemo(
    () => ({
      index: 0,
      groupIndex: 0,
      siblingIndex: 0,
      payload: undefined,
      params,
      hasGroupSiblings: false,
      groupLength: 1,
      routerPanesState: EMPTY_PANES,
      ChildLink: IntentChildLink,
      // No back link: there is no pane to go back to, so the header shows no back or close button
      BackLink: undefined,
      ReferenceChildLink: IntentReferenceChildLink,
      handleEditReference,
      ParameterizedLink: ParameterizedButton,
      replaceCurrent: noop,
      closeCurrent: noop,
      closeCurrentAndAfter: () => onCloseRef.current?.(),
      duplicateCurrent: noop,
      setView: (viewId) => {
        const {view: _view, ...restParams} = params
        setParams(viewId ? {...restParams, view: viewId} : restParams)
      },
      setParams,
      setPayload: noop,
      createPathWithParams,
      navigateIntent,
    }),
    [createPathWithParams, handleEditReference, navigateIntent, params, setParams],
  )

  return <PaneRouterContext value={value}>{children}</PaneRouterContext>
}
