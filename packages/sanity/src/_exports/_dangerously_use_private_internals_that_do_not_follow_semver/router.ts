/**
 * Private internals of `sanity/router`, at the path Studio v7 exports them from, so one plugin
 * version can import them on v6 and v7. Each export re-exports the module that implements it on v6,
 * never a copy of it.
 *
 * Every export can change or disappear in any release, including patch releases, without notice,
 * without a deprecation period and without being mentioned in the changelog. The contract of
 * `sanity/_dangerously_use_private_internals_that_do_not_follow_semver` applies here too.
 */

export {_createNode} from '../../router/route'
export {STICKY_PARAMS} from '../../router/stickyParams'
export {
  type InternalSearchParam,
  type MatchError,
  type MatchOk,
  type MatchResult,
  type NextStateOrOptions,
} from '../../router/types'
export {decodeJsonParams, encodeJsonParams} from '../../router/utils/jsonParamsEncoding'
