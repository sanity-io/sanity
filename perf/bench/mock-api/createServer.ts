import {
  createDebugProxy,
  type DebugProxyServer,
  type ProxyRequest,
  type ProxyResponse,
  writeResponseHead,
} from '@repo/debug-proxy'
import {Subscription} from 'rxjs'

import {handleAuth} from './auth'
import {handleActions, handleDoc, handleDocRevision, handleMutate, handleQuery} from './data'
import {RequestLedger} from './ledger'
import {PresenceHub} from './presence'
import {DATASET_ACL, DATASETS, projectData} from './project'
import {corsHeaders, handlePreflight, json, readBody} from './respond'
import {ListenHub} from './sse'
import {DocumentStore} from './store'
import {type BenchDocument} from './types'

export interface MockApiConfig {
  port: number
  projectId: string
  dataset: string
  /** TLS key/cert (PEM). Omit for a plain HTTP/1.1 listener (contract tests, bench:dev). */
  tls?: {key: string | Buffer; cert: string | Buffer}
  /** Cap concurrent HTTP/2 streams per session, as the real API does at 100. No cap by default. */
  maxConcurrentStreams?: number
}

export interface MockApiServer {
  listen: () => Promise<void>
  close: () => Promise<void>
  /** Origin the studio should use as `apiHost`. */
  url: string
  store: DocumentStore
  hub: ListenHub
  ledger: RequestLedger
  /**
   * Logged-out mode (see mock-api/auth.ts `requireToken`): from now on only
   * requests carrying the bench token are signed in. Set per session before
   * the page loads; `/_bench/reset` turns it off.
   */
  setRequireToken: (requireToken: boolean) => void
  /** The bifur presence socket: parked unless a session switches it live (see presence.ts). */
  presence: PresenceHub
}

/** Strip the `/vX.Y` API-version prefix @sanity/client puts on every path. */
function stripVersion(pathname: string): string {
  return pathname.replace(/^\/v[^/]+/, '')
}

/**
 * The mock Content Lake server. Built on @repo/debug-proxy purely as server
 * plumbing (listener, `<projectId>.localhost` host validation, HTTP/2+TLS);
 * every request is answered locally by the single handler below — there is
 * no upstream, no token, and no pass-through. Unknown endpoints 404 and are
 * recorded in the ledger (mock-drift detection). The `apiHost` passed to the
 * underlying proxy is intentionally unroutable so that its built-in
 * WebSocket upgrade tunneling (bifur) fails fast instead of leaking to the
 * real network.
 */
export function createMockApi(config: MockApiConfig): MockApiServer {
  const store = new DocumentStore()
  const hub = new ListenHub()
  const ledger = new RequestLedger()
  const presence = new PresenceHub()
  let requireToken = false
  // See mock-api/auth.ts `hasSession`; reset with requireToken
  let hasSession = false

  async function handle(req: ProxyRequest, res: ProxyResponse): Promise<void> {
    const url = new URL(req.url ?? '/', 'http://localhost')
    const rawPath = url.pathname
    const path = stripVersion(rawPath)
    const method = req.method ?? 'GET'
    const contentLength = Number(req.headers['content-length'] ?? 0)

    const record = (endpointClass: string, bytesOut: number) =>
      ledger.record({
        method,
        path: rawPath,
        endpointClass,
        bytesIn: contentLength,
        bytesOut,
        at: Date.now(),
      })

    if (method === 'OPTIONS') {
      handlePreflight(req, res)
      return
    }

    // --- control plane (no version prefix, never CORS-relevant) -------------
    if (rawPath === '/_bench/reset' && method === 'POST') {
      hub.closeAll()
      store.reset()
      ledger.reset()
      presence.reset()
      requireToken = false
      hasSession = false
      json(req, res, 200, {ok: true})
      return
    }
    if (rawPath === '/_bench/seed' && method === 'POST') {
      const body = JSON.parse((await readBody(req)).toString('utf8')) as {
        documents: BenchDocument[]
      }
      store.seed(body.documents)
      json(req, res, 200, {ok: true, count: body.documents.length})
      return
    }
    if (rawPath === '/_bench/requests' && method === 'GET') {
      json(req, res, 200, ledger.snapshot())
      return
    }

    // --- auth / user ---------------------------------------------------------
    const authResponse = handleAuth({
      method,
      path,
      query: url.searchParams,
      authorization: req.headers.authorization,
      requireToken,
      hasSession,
    })
    if (authResponse) {
      if (authResponse.startsSession) hasSession = true
      record('auth', json(req, res, authResponse.status, authResponse.body))
      return
    }
    if (path.startsWith('/users/me')) {
      ledger.recordUnexpected(method, rawPath)
      record('auth', json(req, res, 404, {error: 'not implemented in bench mock'}))
      return
    }
    // User profiles (userStore.ts batches ids into one path) — only the live
    // presence peer is known; anything else stays an unexpected endpoint
    const usersMatch = path.match(/^\/users\/([^/]+)$/)
    const peerProfiles = usersMatch
      ? decodeURIComponent(usersMatch[1])
          .split(',')
          .map((userId) => presence.userProfile(userId))
      : []
    if (peerProfiles.length > 0 && peerProfiles.every((profile) => profile !== null)) {
      record('users', json(req, res, 200, peerProfiles))
      return
    }

    // --- project metadata ----------------------------------------------------
    const aclMatch = path.match(/^\/projects\/([^/]+)\/datasets\/([^/]+)\/acl$/)
    if (aclMatch) {
      record('project', json(req, res, 200, DATASET_ACL))
      return
    }
    // UI-state persistence through the App SDK's preferences. Nothing is stored and writes are
    // echoed: sessions must not inherit UI state from each other.
    const preferencesMatch = path.match(
      /^\/projects\/[^/]+\/users\/me\/preferences(?:\/([^/]+)(\/items(?:\/[^/]+)?)?)?$/,
    )
    if (preferencesMatch) {
      const [, key, items] = preferencesMatch
      const unset = (name: string) => ({key: name, activeValue: null, activeLevel: 'default'})
      if (items) {
        record('preferences', json(req, res, 200, {data: [], nextCursor: null}))
        return
      }
      if (method === 'PUT') {
        const {value} = JSON.parse((await readBody(req)).toString('utf8')) as {value: unknown}
        record(
          'preferences',
          json(req, res, 200, {key, value, activeValue: value, activeLevel: 'user@project'}),
        )
        return
      }
      if (key) {
        record('preferences', json(req, res, 200, unset(decodeURIComponent(key))))
        return
      }
      record('preferences', json(req, res, 200, {data: url.searchParams.getAll('keys').map(unset)}))
      return
    }
    const projectSubMatch = path.match(/^\/projects\/([^/]+)(\/.*)?$/)
    if (projectSubMatch) {
      const sub = projectSubMatch[2] ?? ''
      if (sub === '' || sub === '/') {
        record('project', json(req, res, 200, projectData(config.projectId)))
        return
      }
      if (sub === '/datasets' || sub.startsWith('/datasets?')) {
        record('project', json(req, res, 200, DATASETS))
        return
      }
      if (sub === '/grants') {
        record('project', json(req, res, 200, {}))
        return
      }
      // The deployed-studio and Canvas app id lookups (userApplicationCache.ts, fetchCreateCompatibleAppId.ts)
      if (sub === '/applications') {
        record('project', json(req, res, 200, {data: [], nextCursor: null}))
        return
      }
      ledger.recordUnexpected(method, rawPath)
      record('project', json(req, res, 404, {error: 'not implemented in bench mock'}))
      return
    }
    if (path === '/datasets' && method === 'GET') {
      // `client.datasets.list()` on the project host (Vision's dataset picker)
      record('project', json(req, res, 200, DATASETS))
      return
    }
    if (path === '/features' || path.startsWith('/features/')) {
      record('features', json(req, res, 200, []))
      return
    }
    if (path.startsWith('/journey')) {
      record('journey', json(req, res, 200, null))
      return
    }
    if (path === '/ping' || path.startsWith('/data/ping')) {
      // As the real API does: the Studio reads its protocol off this request's resource timing
      record(
        'ping',
        json(req, res, 200, {pong: true}, {'x-sanity-shard': 'bench', 'timing-allow-origin': '*'}),
      )
      return
    }
    if (path === '/intake/telemetry-status') {
      // Telemetry consent (StudioTelemetryProvider) — denied keeps the
      // studio from batching/sending events: deterministic and quiet
      record('telemetry', json(req, res, 200, {status: 'denied'}))
      return
    }
    if (path === '/help') {
      // Navbar help resources + module version check (helpResources.ts) —
      // every field of ResourcesResponse is optional
      record('help', json(req, res, 200, {}))
      return
    }
    if (path.match(/^\/agent\/[^/]+\/bundles\/.*listen/)) {
      // Dashboard-bridge bundle listener — park it on an empty event stream
      // so it doesn't 404-retry-loop
      record('agent', 0)
      hub.connect(res, [], corsHeaders(req))
      return
    }
    if (path === '/collaboration/comments/listen') {
      // Comments listener — the comments API is the default since #15817, so every document
      // the bench opens subscribes. Park it on an empty event stream: a 404 leaves the store
      // in an error state (and logs a console error, which fails the session) for a dataset
      // that has no comments anyway.
      record('comments', 0)
      hub.connect(res, [], corsHeaders(req))
      return
    }
    if (path === '/collaboration/comments/query') {
      // The same store's initial fetch. No scenario authors comments, so the honest answer
      // is an empty result rather than a 404 the store would surface as an error.
      record(
        'comments',
        json(req, res, 200, {ms: 0, query: url.searchParams.get('query') ?? '', result: []}),
      )
      return
    }

    // --- data ----------------------------------------------------------------
    const eventsMatch = path.match(/^\/data\/history\/([^/]+)\/events\/documents\//)
    if (eventsMatch && method === 'GET') {
      // The events store fetches this on document open (not lazily) and logs
      // a console error on failure — answer with an empty event list
      // (shape: getInitialFetchEvents.ts)
      record('history', json(req, res, 200, {events: {}, nextCursor: ''}))
      return
    }
    // A document at a specific revision (divergence/changes machinery). Must
    // come before the general history routes; distinct from /events/documents/.
    const docRevisionMatch = path.match(/^\/data\/history\/([^/]+)\/documents\/([^/?]+)/)
    if (docRevisionMatch && method === 'GET') {
      record('history', handleDocRevision(req, res, store, docRevisionMatch[2]))
      return
    }
    const translogMatch = path.match(/^\/data\/history\/([^/]+)\/transactions\//)
    if (translogMatch && method === 'GET') {
      // NDJSON stream of transactions; an empty body means no history
      // (shape: getTransactionsLogs.ts). Also fetched on document open.
      writeResponseHead(res, 200, undefined, {
        ...corsHeaders(req),
        'content-type': 'application/x-ndjson',
      })
      res.end()
      record('history', 0)
      return
    }
    const listenMatch = path.match(/^\/data\/listen\/([^/]+)$/)
    if (listenMatch && method === 'GET') {
      const idsParam = url.searchParams.get('$ids')
      const ids = idsParam ? (JSON.parse(idsParam) as string[]) : null
      record('listen', 0)
      hub.connect(res, ids, corsHeaders(req))
      return
    }
    const docMatch = path.match(/^\/data\/doc\/([^/]+)\/(.+)$/)
    if (docMatch && method === 'GET') {
      record('doc', handleDoc(req, res, store, docMatch[2]))
      return
    }
    const queryMatch = path.match(/^\/data\/query\/([^/]+)/)
    if (queryMatch) {
      record('query', await handleQuery(req, res, store, url))
      return
    }
    const mutateMatch = path.match(/^\/data\/mutate\/([^/]+)/)
    if (mutateMatch && method === 'POST') {
      record('mutate', await handleMutate(req, res, store, hub))
      return
    }
    const actionsMatch = path.match(/^\/data\/actions\/([^/]+)/)
    if (actionsMatch) {
      if (method === 'GET') {
        // Actions feature toggle (see e2e/helpers/mockActionsFeatureToggle.ts)
        record('actions', json(req, res, 200, {enabled: true, compatibleStudioVersions: '*'}))
        return
      }
      record('actions', await handleActions(req, res, store, hub))
      return
    }

    // --- unknown -------------------------------------------------------------
    ledger.recordUnexpected(method, rawPath)
    record('other', json(req, res, 404, {error: `bench mock: no handler for ${method} ${rawPath}`}))
  }

  const proxy: DebugProxyServer = createDebugProxy({
    port: config.port,
    // Deliberately unroutable: the debug-proxy tunnels WebSocket upgrades to
    // this host, and the bench must never reach a real network. The RFC 2606
    // `.invalid` TLD is guaranteed not to resolve, so any leak fails fast at
    // DNS. (It must be a *name*, not an IP — the proxy prefixes the projectId,
    // and `benchexp.127.0.0.1` is not a valid URL host.)
    apiHost: 'bench.invalid',
    tls: config.tls,
    // Node's HTTP/2 rapid reset protection closes the whole session when a
    // client cancels more than 1000 streams in a burst (then 33 per second).
    // A studio that builds a listenQuery during render (the listenQueryPane
    // scenario) cancels a /data/listen stream on every render, so the session
    // closed mid-run and every other listener failed with
    // ERR_CONNECTION_CLOSED. The mock only listens on loopback, so the
    // protection is not needed here.
    http2Options: {
      streamResetBurst: 1_000_000,
      streamResetRate: 1_000_000,
      settings:
        config.maxConcurrentStreams === undefined
          ? undefined
          : {maxConcurrentStreams: config.maxConcurrentStreams},
    },
    routes: [],
    // bifur presence socket: parked unless a soak goes live (see presence.ts)
    upgradeHandler: presence.handleUpgrade,
    defaultHandler: (req, res) => {
      handle(req, res).catch((error) => {
        console.error('[bench-mock] handler error:', error)
        if (!res.headersSent) {
          json(req, res, 500, {error: error instanceof Error ? error.message : String(error)})
        } else if (!res.writableEnded) {
          res.end()
        }
      })
      return Subscription.EMPTY
    },
  })

  const protocol = config.tls ? 'https' : 'http'

  return {
    listen: async () => {
      await proxy.listen()
    },
    close: async () => {
      hub.closeAll()
      presence.reset()
      await proxy.close()
    },
    url: `${protocol}://localhost:${config.port}`,
    store,
    hub,
    ledger,
    presence,
    setRequireToken: (next) => {
      requireToken = next
      hasSession = false
    },
  }
}
