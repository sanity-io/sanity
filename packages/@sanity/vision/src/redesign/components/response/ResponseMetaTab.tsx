import {Badge} from '@astryxdesign/core/Badge'
import {Grid} from '@astryxdesign/core/Grid'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {IconButton} from '@astryxdesign/core/IconButton'
import {VStack} from '@astryxdesign/core/VStack'
import {type SyncTag} from '@sanity/client'
import {CopyIcon} from '@sanity/icons/Copy'
import {type CSSProperties, type ReactNode, useMemo} from 'react'
import {useNumberFormat} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {useVisionTelemetry} from '../../../__telemetry__/useVisionTelemetry'
import {visionLocaleNamespace} from '../../../i18n'
import {VisionInput} from '../../../ui/inputs'
import {layoutStyles} from '../../../ui/layout'
import {VisionText} from '../../../ui/VisionText'
import {formatDuration, formatMeasuredDuration} from '../../../util/formatDuration'
import {isApiCdnHost} from '../../../util/parseQueryUrl'
import {encodedQuerySizeOfUrl, QUERY_URL_SIZE_LIMIT} from '../../../util/queryRequestMethod'
import {useCopyToClipboard} from '../../hooks/useCopyToClipboard'
import {type ResolvedRequest} from '../../hooks/useResolvedRequest'
import {type SyncTagLookupSource, useSyncTagLookup} from '../../hooks/useSyncTagLookup'
import {type VisionResponseMeta} from '../../store/types'
import {type ApiRegion, regionOfShard} from '../../util/apiRegions'
import {API_CDN_DOCS_URL} from '../../util/docsUrls'
import {formatBytes} from '../../util/payloadSize'
import {type LocalAnswer, localRoundTrip} from '../../util/queryNetwork'
import {formatSyncTagMeaning, MAX_SYNC_TAG_PROBES} from '../../util/syncTagLookup'
import {isWildcardSyncTag, sortSyncTags} from '../../util/syncTags'
import {browserLocation, offsetLocation} from '../../util/timeZoneLocation'
import {CdnBlockedNotice} from '../CdnBlockedNotice'
import {HelpPopover} from '../HelpPopover'
import {VisionTooltip, VisionTooltipTarget} from '../VisionTooltip'
import {NetworkGlobe} from './NetworkGlobe'
import * as styles from './syncTagsToggle.module.css'

const LABEL: CSSProperties = {whiteSpace: 'nowrap'}
/** Keeps the info button from making its row taller than the text next to it */
const INLINE_ICON: CSSProperties = {height: 0, display: 'flex', alignItems: 'center'}
/** Narrower than this, the details wrap below the globe */
const DETAILS_MIN_WIDTH: CSSProperties = {minWidth: 280}
/** Wraps the explanation instead of stretching the tooltip across the page */
const WILDCARD_TOOLTIP: CSSProperties = {maxWidth: 280}
/** A row of the grid, whose label sits on the baseline of the first line of its value */
function MetaRow({label, children}: {label: ReactNode; children: ReactNode}) {
  return (
    <>
      <VisionText data-testid="vision-response-meta-label" muted size={1} as="div" style={LABEL}>
        {label}
      </VisionText>
      <VStack xstyle={layoutStyles.minWidth0}>{children}</VStack>
    </>
  )
}

/** Space scale steps for each level of a local answer's timing rows */
const ROW_INDENT = [0, 3, 4] as const

/**
 * Labels for the rows of a local answer's round trip that Vision measured itself, around
 * groq-store-wasm's. Literal strings: experimental service worker feature that may be removed.
 */
function measuredRowLabel(name: string): string | undefined {
  if (name === 'browser') return 'Browser to service worker and back'
  if (name === 'page') return 'In this page: the client and reading the response'
  return undefined
}

function isCdnUrl(url: string): boolean {
  try {
    return isApiCdnHost(new URL(url).hostname)
  } catch {
    return false
  }
}

/**
 * The local copy's size: how many documents, in how much WebAssembly memory, as far as known.
 * Literal strings: experimental service worker feature that may be removed.
 */
function localCopyLabel(local: LocalAnswer, numberFormat: Intl.NumberFormat): string | undefined {
  const documents = local.documents === undefined ? undefined : numberFormat.format(local.documents)
  const memory = local.memoryBytes === undefined ? undefined : formatBytes(local.memoryBytes)
  if (documents && memory) {
    return `${documents} documents in ${memory} of WebAssembly, on this device`
  }
  if (documents) {
    return `${documents} documents, on this device`
  }
  if (memory) {
    return `${memory} of WebAssembly, on this device`
  }
  return undefined
}

/** Region label for a local answer, or the remote shard/region otherwise */
function localRegionLabel(
  local: LocalAnswer | undefined,
  region: ApiRegion | undefined,
  shard: string | undefined,
  unknown: string,
): string {
  if (local) {
    return 'memory'
  }
  if (region) return `${region.id} (${region.location})`
  return shard ?? unknown
}

export interface ResponseMetaTabProps {
  meta: VisionResponseMeta | undefined
  url: string | undefined
  resolved: Pick<ResolvedRequest, 'useCdn' | 'isCdnBlockedByPerspective'>
  /** The tab's perspective as the perspective select names it, for why the CDN is not used */
  perspectiveName: string
  /** Where the Sync tags row looks up what the tags stand for; absent while the setting is off */
  syncTagLookup?: SyncTagLookupSource
}

const NO_SYNC_TAGS: readonly SyncTag[] = []

/**
 * The response's sync tags. With the lookup on, the label is a button that switches between the
 * tags as they came and what they stand for; a tag the lookup could not find stays as it came.
 */
function SyncTagsRow(props: {
  meta: VisionResponseMeta | undefined
  lookup: SyncTagLookupSource | undefined
  notApplicable: string
}) {
  const {meta, lookup, notApplicable} = props
  const {t} = useTranslation(visionLocaleNamespace)
  const tags = useMemo(() => (meta ? sortSyncTags(meta.syncTags) : NO_SYNC_TAGS), [meta])
  const {pressed, toggle, state} = useSyncTagLookup(lookup, tags)
  const label = t('vision.response.sync-tags')

  if (tags.length === 0) {
    return (
      <MetaRow label={label}>
        <VisionText muted size={1} as="div">
          {meta ? t('vision.response.sync-tags.none') : notApplicable}
        </VisionText>
      </MetaRow>
    )
  }

  const resolved = state.status === 'resolved' ? state.resolved : undefined
  const unresolvedCount = resolved ? tags.filter((tag) => !resolved.has(tag)).length : 0
  let note: ReactNode = null
  if (state.status === 'loading') note = t('vision.response.sync-tags.resolving')
  else if (state.status === 'failed') {
    note = t('vision.response.sync-tags.resolve-failed', {message: state.message})
  } else if (unresolvedCount > 0) {
    note = t('vision.response.sync-tags.partly-resolved', {
      count: unresolvedCount,
      total: tags.length,
    })
  }

  return (
    <MetaRow
      label={
        lookup ? (
          <VisionTooltip
            content={
              pressed
                ? t('vision.response.sync-tags.show-raw')
                : t('vision.response.sync-tags.show-resolved')
            }
          >
            <button
              aria-pressed={pressed}
              className={styles.toggle}
              data-testid="vision-meta-sync-tags-toggle"
              onClick={toggle}
              type="button"
            >
              {label}
            </button>
          </VisionTooltip>
        ) : (
          label
        )
      }
    >
      <VStack gap={2}>
        <HStack
          aria-busy={state.status === 'loading' || undefined}
          data-testid="vision-meta-sync-tags"
          wrap="wrap"
          gap={1}
        >
          {tags.map((tag) => {
            const meaning = resolved?.get(tag)
            const shown = meaning ? formatSyncTagMeaning(meaning) : tag
            // A tag that covers a whole dataset: this one, or another read through a reference
            let wholeDataset: string | undefined
            if (isWildcardSyncTag(shown) || isWildcardSyncTag(tag)) {
              wholeDataset = t('vision.response.sync-tags.wildcard')
            } else if (meaning?.kind === 'dataset') {
              wholeDataset = t('vision.response.sync-tags.other-dataset', {
                dataset: meaning.dataset,
              })
            }
            if (wholeDataset) {
              return (
                <VisionTooltip
                  content={
                    <VStack style={WILDCARD_TOOLTIP}>
                      <VisionText size={1} as="div">
                        {wholeDataset}
                      </VisionText>
                    </VStack>
                  }
                  key={tag}
                >
                  <VisionTooltipTarget>
                    <Badge
                      data-resolved={resolved ? String(meaning !== undefined) : undefined}
                      data-wildcard=""
                      label={shown}
                      variant="error"
                    />
                  </VisionTooltipTarget>
                </VisionTooltip>
              )
            }
            return (
              <span
                key={tag}
                title={
                  resolved
                    ? meaning
                      ? tag
                      : t('vision.response.sync-tags.unresolved', {budget: MAX_SYNC_TAG_PROBES})
                    : undefined
                }
              >
                <Badge
                  data-resolved={resolved ? String(meaning !== undefined) : undefined}
                  label={shown}
                  variant={meaning ? 'success' : 'neutral'}
                />
              </span>
            )
          })}
        </HStack>
        {note && (
          <VisionText
            data-testid="vision-meta-sync-tags-note"
            muted
            size={0}
            as="div"
            role="status"
          >
            {note}
          </VisionText>
        )}
      </VStack>
    </MetaRow>
  )
}

/**
 * The shown response and how it travelled: its timing and size, which endpoint answered it,
 * whether from the CDN's cache, and where the query ran, on a globe from roughly where you are
 */
export function ResponseMetaTab(props: ResponseMetaTabProps) {
  const {meta, url, resolved, perspectiveName, syncTagLookup} = props
  const {t} = useTranslation(visionLocaleNamespace)
  const copyToClipboard = useCopyToClipboard()
  const telemetry = useVisionTelemetry()
  const compactNumber = useNumberFormat({notation: 'compact'})
  const you = useMemo(() => browserLocation(), [])
  const network = meta?.network
  const local = network?.local
  // The crab needs somewhere to stand even when the time zone names no place (UTC).
  const isLocal = Boolean(local)
  const globeLocation = useMemo(() => (isLocal ? (you ?? offsetLocation()) : you), [isLocal, you])
  const localCopy = local ? localCopyLabel(local, compactNumber) : undefined
  const region = useMemo(() => regionOfShard(network?.shard), [network?.shard])
  const notApplicable = t('result.timing-not-applicable')

  if (!meta && !url) {
    return (
      <VStack padding={3}>
        <VisionText muted size={1} as="div">
          {t('vision.response.empty')}
        </VisionText>
      </VStack>
    )
  }

  const viaCdn = meta ? (network ? network.viaCdn : isCdnUrl(meta.url)) : false
  const cacheHit = Boolean(network?.cacheHit)
  let cache = t('vision.network.cache.none')
  if (viaCdn) cache = cacheHit ? t('vision.network.cache.hit') : t('vision.network.cache.miss')
  if (local) cache = 'A local copy of the dataset, kept current by a live listener'
  let endpoint = viaCdn ? t('vision.network.endpoint.cdn') : t('vision.network.endpoint.api')
  if (local) endpoint = 'Service Worker'
  const showCdnHint = !local && !viaCdn && !resolved.useCdn && !resolved.isCdnBlockedByPerspective

  return (
    <VStack data-testid="vision-response-meta" padding={3}>
      <HStack align="start" wrap="wrap" gap={5}>
        {meta && (
          <VStack gap={2}>
            <NetworkGlobe api={region} local={isLocal} reachedApi={!cacheHit} you={globeLocation} />
            {/* For local answers the crab on the globe is you; it needs no label */}
            {!local && (
              <HStack align="center" gap={2} justify="center">
                <Badge label={t('vision.network.you')} variant="info" />
                {region && <Badge label={region.id} variant="warning" />}
              </HStack>
            )}
          </VStack>
        )}
        <VStack style={DETAILS_MIN_WIDTH} xstyle={layoutStyles.grow}>
          <VStack gap={5}>
            <Grid
              columnGap={5}
              data-testid="vision-response-meta-rows"
              rowGap={3}
              xstyle={[
                layoutStyles.alignBaseline,
                layoutStyles.gridColumns('max-content minmax(0, 1fr)'),
              ]}
            >
              {local && meta ? (
                <MetaRow label={t('vision.network.end-to-end-time')}>
                  <VStack gap={2}>
                    <VisionText data-testid="vision-network-timing" size={1} as="div">
                      {formatMeasuredDuration(meta.e2eMs)}
                    </VisionText>
                    {localRoundTrip(meta.e2eMs, local, network?.headersMs).map((row) => {
                      const label = measuredRowLabel(row.name) ?? row.desc ?? row.name
                      const duration = formatMeasuredDuration(row.dur)
                      const entry = `${label}: ${duration}`
                      return (
                        <VStack key={row.name}>
                          <VisionText
                            data-testid={`vision-network-timing-${row.name}`}
                            muted
                            size={0}
                            as="div"
                          >
                            {entry}
                          </VisionText>
                        </VStack>
                      )
                    })}
                  </VStack>
                </MetaRow>
              ) : (
                <>
                  {/* A row each, as no text may follow a time on its line: it would move whenever a
                      refetch takes a digit more or less */}
                  <MetaRow label={t('vision.network.execution-time')}>
                    <VisionText data-testid="vision-meta-execution" size={1} as="div">
                      {meta ? formatDuration(meta.ms) : notApplicable}
                    </VisionText>
                  </MetaRow>
                  <MetaRow label={t('vision.network.end-to-end-time')}>
                    <VisionText data-testid="vision-meta-e2e" size={1} as="div">
                      {meta ? formatMeasuredDuration(meta.e2eMs) : notApplicable}
                    </VisionText>
                  </MetaRow>
                </>
              )}
              <MetaRow label={t('vision.response.payload-size')}>
                <VisionText data-testid="vision-meta-payload" size={1} as="div">
                  {meta ? formatBytes(meta.payloadBytes) : notApplicable}
                </VisionText>
              </MetaRow>
              {meta && (
                <>
                  <MetaRow label={t('vision.network.endpoint')}>
                    <HStack align="center" gap={2}>
                      <VisionText
                        data-testid="vision-network-endpoint"
                        size={1}
                        weight="medium"
                        as="div"
                      >
                        {endpoint}
                      </VisionText>
                      {showCdnHint && (
                        <span style={INLINE_ICON}>
                          <HelpPopover
                            content={t('vision.network.use-cdn-hint')}
                            docsUrl={API_CDN_DOCS_URL}
                            label={t('vision.network.use-cdn-hint.label')}
                            testId="vision-network-endpoint-info"
                          />
                        </span>
                      )}
                    </HStack>
                  </MetaRow>
                  <MetaRow label={t('vision.network.cache')}>
                    <VStack gap={2}>
                      <VisionText data-testid="vision-network-cache" size={1} as="div">
                        {cache}
                      </VisionText>
                      {!local && network?.cacheControl && (
                        <VisionText muted size={0} as="div">
                          {`Cache-Control: ${network.cacheControl}`}
                        </VisionText>
                      )}
                    </VStack>
                  </MetaRow>
                  <MetaRow label={t('vision.network.method')}>
                    <VStack gap={2}>
                      <VisionText data-testid="vision-network-method" size={1} as="div">
                        {meta.method === 'POST'
                          ? t('vision.network.method.post')
                          : t('vision.network.method.get')}
                      </VisionText>
                      {meta.method === 'POST' && (
                        <VisionText
                          data-testid="vision-network-method-explained"
                          muted
                          size={0}
                          as="div"
                        >
                          {t('vision.network.method.post-explained', {
                            size: encodedQuerySizeOfUrl(meta.url),
                            limit: QUERY_URL_SIZE_LIMIT,
                          })}
                        </VisionText>
                      )}
                    </VStack>
                  </MetaRow>
                  <MetaRow label={t('vision.network.region')}>
                    <VStack gap={2}>
                      <VisionText data-testid="vision-network-region" size={1} as="div">
                        {localRegionLabel(
                          local,
                          region,
                          network?.shard,
                          t('vision.network.region.unknown'),
                        )}
                      </VisionText>
                      {localCopy && (
                        <VisionText data-testid="vision-network-local-copy" muted size={0} as="div">
                          {localCopy}
                        </VisionText>
                      )}
                      {!local && region && network?.shard && (
                        <VisionText muted size={0} as="div">
                          {network.shard}
                        </VisionText>
                      )}
                    </VStack>
                  </MetaRow>
                </>
              )}
              <SyncTagsRow lookup={syncTagLookup} meta={meta} notApplicable={notApplicable} />
              {!local && network?.traceId && (
                <MetaRow label={t('vision.network.trace')}>
                  <VisionText size={1} truncate={1} as="div">
                    <code>{network.traceId}</code>
                  </VisionText>
                </MetaRow>
              )}
              {url && (
                <MetaRow label={t('query.url')}>
                  <HStack gap={1}>
                    <VStack xstyle={[layoutStyles.minWidth0, layoutStyles.grow]}>
                      <VisionInput
                        aria-label={t('query.url')}
                        data-testid="vision-query-url"
                        fontSize={1}
                        padding={2}
                        readOnly
                        type="url"
                        value={url}
                      />
                    </VStack>
                    <VisionTooltip content={t('action.copy-url-to-clipboard')}>
                      <IconButton
                        label={t('action.copy-url-to-clipboard')}
                        variant="secondary"
                        icon={<Icon icon={CopyIcon} />}
                        size="sm"
                        onClick={() =>
                          void copyToClipboard(url, t('action.copy-url-to-clipboard')).then(
                            (copied) => {
                              if (copied) telemetry.copied('url')
                            },
                          )
                        }
                      />
                    </VisionTooltip>
                  </HStack>
                </MetaRow>
              )}
            </Grid>
            {meta?.method === 'POST' && url && (
              <VisionText data-testid="vision-query-url-posted" muted size={1} as="div">
                {t('vision.response.url.sent-as-post')}
              </VisionText>
            )}
            {!local && cacheHit && (
              <VisionText muted size={1} as="div">
                {t('vision.network.cache.hit-explained')}
              </VisionText>
            )}
            {!local && resolved.isCdnBlockedByPerspective && (
              <CdnBlockedNotice
                perspectiveName={perspectiveName}
                testId="vision-network-cdn-blocked"
              />
            )}
          </VStack>
        </VStack>
      </HStack>
    </VStack>
  )
}
