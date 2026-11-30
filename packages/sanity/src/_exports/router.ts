export {IntentLink, type IntentLinkProps} from '../router/IntentLink'
export {Link, type LinkProps} from '../router/Link'
export {_createNode, route, type RouteNodeOptions, type RouteObject} from '../router/route'
export {RouterProvider, type RouterProviderProps} from '../router/RouterProvider'
export {RouteScope, type RouteScopeProps} from '../router/RouteScope'
export {StateLink, type StateLinkProps} from '../router/StateLink'
export {STICKY_PARAMS} from '../router/stickyParams'
export type {
  BaseIntentParams,
  IntentJsonParams,
  IntentParameters,
  InternalSearchParam,
  MatchError,
  MatchOk,
  MatchResult,
  NavigateBaseOptions,
  NavigateOptions,
  NavigateOptionsWithState,
  NextStateOrOptions,
  Route,
  RouteChildren,
  Router,
  RouterContextValue,
  RouterNode,
  RouterState,
  RouteSegment,
  RouteTransform,
  SearchParam,
} from '../router/types'
export {useIntentLink, type UseIntentLinkOptions} from '../router/useIntentLink'
export {useLink, type UseLinkOptions} from '../router/useLink'
export {RouterContext, useRouter} from '../router/useRouter'
export {useRouterState} from '../router/useRouterState'
export {useStateLink, type UseStateLinkOptions} from '../router/useStateLink'
export {decodeJsonParams, encodeJsonParams} from '../router/utils/jsonParamsEncoding'
// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
export {withRouter, WithRouter, type WithRouterProps} from '../router/withRouter'
