/* oxlint-disable i18next/no-literal-string, @sanity/i18n/no-attribute-string-literals -- Diagnostics uses fixed English terminology so support and users see the same technical labels. */
import {Badge} from '@astryxdesign/core/Badge'
import {Grid} from '@astryxdesign/core/Grid'
import {Heading} from '@astryxdesign/core/Heading'
import {HStack} from '@astryxdesign/core/HStack'
import {Switch} from '@astryxdesign/core/Switch'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {media, primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {DownloadIcon} from '@sanity/icons/Download'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, useState} from 'react'

import {Button} from '../../../../../ui-components/button/Button'
import {StudioCard} from '../../../../astryx'
import {LISTENER_WARNING_THRESHOLD} from '../../../../network/listenerCountWarning'
import {type StudioDiagnostics} from '../../../diagnostics/gatherStudioDiagnostics'
import {type StyleSheetDiagnostic} from '../../../diagnostics/getStylesDiagnostics'
import {layoutStyles} from '../layoutStyles'
import {RequestPerformanceReport} from './RequestPerformanceReport'

type BadgeVariant = 'neutral' | 'success' | 'warning' | 'error'
type TextAlign = 'start' | 'center' | 'end'

const styles = stylex.create({
  code: {
    fontFamily: primitives['--sanity-font-family-mono'],
    overflowWrap: 'anywhere',
  },
  // The two groups of the header stack from the first breakpoint on
  headerRow: {
    alignItems: 'stretch',
    flexDirection: {
      default: 'column',
      [media.media0]: 'row',
    },
  },
  grow: {
    flex: 1,
  },
  twoColumns: {
    gridTemplateColumns: {
      default: 'repeat(1, minmax(0, 1fr))',
      [media.media1]: 'repeat(2, minmax(0, 1fr))',
    },
  },
  metricColumns: {
    gridTemplateColumns: {
      default: 'repeat(1, minmax(0, 1fr))',
      [media.media0]: 'repeat(3, minmax(0, 1fr))',
    },
  },
  requestRow: {
    alignItems: {
      default: 'flex-start',
      [media.media0]: 'center',
    },
    flexDirection: {
      default: 'column',
      [media.media0]: 'row',
    },
  },
  hidden: {
    visibility: 'hidden',
  },
  metricstart: {
    textAlign: {
      default: 'start',
      [media.media0]: 'start',
    },
  },
  metriccenter: {
    textAlign: {
      default: 'start',
      [media.media0]: 'center',
    },
  },
  metricend: {
    textAlign: {
      default: 'start',
      [media.media0]: 'end',
    },
  },
  sectionHeader: {
    position: 'relative',
  },
  sectionAction: {
    alignItems: 'center',
    display: 'flex',
    height: '100%',
    position: 'absolute',
    right: 0,
    top: 0,
  },
  label: {
    flex: 1,
  },
  wideLabel: {
    flex: 3,
  },
  value: {
    flex: 2,
    minWidth: 0,
    textAlign: 'right',
  },
})

type DiagnosticStatus = StudioDiagnostics['network']['protocol']['status']

const DIAGNOSTIC_STATUS_LABELS: Record<DiagnosticStatus, string> = {
  error: 'Error',
  success: 'Success',
  timeout: 'Timed out',
  unsupported: 'Unsupported',
}

const BYTE_UNITS = ['B', 'kB', 'MB', 'GB', 'TB', 'PB'] as const

/** @internal */
export interface DiagnosticsReportProps {
  diagnostics: StudioDiagnostics
  onDownloadSchema?: () => void
  onRunAgain: () => void
  runAgainLabel?: string
}

/** @internal */
export function DiagnosticsReport({
  diagnostics,
  onDownloadSchema,
  onRunAgain,
  runAgainLabel = 'Run again',
}: DiagnosticsReportProps) {
  const [useUtc, setUseUtc] = useState(true)
  const {browser, network, schema, studio, styles: styleDiagnostics, user} = diagnostics

  const roles = user.roles.map((role) => role.title || role.name).join(', ')
  const localStorageResult = browser.localStorage
    ? formatStorageResult(browser.localStorage)
    : undefined
  const connection = browser.connection
    ? [
        browser.connection.effectiveType,
        formatOptional(browser.connection.downlinkMbps, (value) => `${value} Mbps`),
        formatOptional(browser.connection.roundtripTimeMs, (value) => `${value} ms RTT`),
        browser.connection.saveData ? 'Save data enabled' : undefined,
      ]
        .filter(Boolean)
        .join(' · ')
    : undefined
  const hardware = [
    formatOptional(browser.hardwareConcurrency, (value) => `${value} logical processors`),
    formatOptional(browser.deviceMemoryGb, (value) => `${value} GB memory`),
  ].filter(Boolean)

  return (
    <VStack gap={5}>
      <StudioCard padding={3} radius={2} tone="transparent">
        <HStack gap={5} xstyle={[layoutStyles.shrinkable, styles.headerRow]}>
          <div {...stylex.props(layoutStyles.shrinkable, styles.grow)}>
            <MetricGrid
              metrics={[
                {
                  label: 'Started',
                  value: formatHeaderTime(diagnostics.startedAt, useUtc),
                },
                {
                  label: 'Completed',
                  value: formatHeaderTime(diagnostics.generatedAt, useUtc),
                },
                {
                  label: 'Diagnostics duration',
                  value: formatMilliseconds(diagnostics.durationMs),
                },
              ]}
            />
          </div>
          <HStack gap={5} xstyle={[layoutStyles.shrinkable, styles.headerRow]}>
            <VStack gap={2} xstyle={layoutStyles.shrinkable}>
              <Text as="div" hasCapsize type="supporting">
                UTC time
              </Text>
              <Switch
                isLabelHidden
                label="UTC time"
                onChange={() => setUseUtc((current) => !current)}
                value={useUtc}
              />
            </VStack>
            <VStack gap={2} xstyle={layoutStyles.shrinkable}>
              <Text aria-hidden="true" as="div" hasCapsize type="supporting" xstyle={styles.hidden}>
                {runAgainLabel}
              </Text>
              <Button mode="default" onClick={onRunAgain} text={runAgainLabel} />
            </VStack>
          </HStack>
        </HStack>
      </StudioCard>

      <Grid gap={3} xstyle={[layoutStyles.shrinkable, styles.twoColumns]}>
        <ReportSection testId="diagnostics-studio" title="Studio">
          <DetailRow label="Studio version" monospace value={studio.version} />
          <DetailRow label="React version" monospace value={studio.reactVersion} />
          <DetailRow label="Workspaces" value={studio.workspaceCount} />
          <DetailRow label="Unique targets" value={studio.uniqueTargetCount} />
          <DetailRow label="Auto-updates" value={formatEnabled(studio.autoUpdates)} />
        </ReportSection>

        <ReportSection testId="diagnostics-workspace" title="Workspace">
          <DetailRow label="Name" value={studio.workspaceTitle || studio.workspaceName} />
          <DetailRow label="Project ID" monospace value={studio.projectId} />
          <DetailRow label="Dataset" monospace value={studio.dataset} />
          <DetailRow label="API host" monospace value={studio.apiHost} />
        </ReportSection>

        <ReportSection
          action={
            onDownloadSchema ? (
              <Button
                aria-label="Download schema"
                icon={DownloadIcon}
                mode="bleed"
                onClick={onDownloadSchema}
                tooltipProps={{content: 'Download schema'}}
              />
            ) : undefined
          }
          testId="diagnostics-schema"
          title="Schema"
        >
          <DetailRow label="Document types" value={schema.documentTypes} />
          <DetailRow label="Object types" value={schema.objectTypes} />
          <DetailRow label="Primitive types" value={schema.primitiveTypes} />
        </ReportSection>

        <ReportSection testId="diagnostics-user" title="User">
          <DetailRow label="User ID" monospace value={user.id} />
          <DetailRow label="Provider" value={user.provider} />
          <DetailRow label="Roles" value={roles || undefined} />
        </ReportSection>

        <ReportSection testId="diagnostics-browser" title="Browser">
          <DetailRow label="User agent" monospace truncate value={browser.userAgent} />
          <DetailRow label="Language" value={browser.language} />
          <DetailRow label="Timezone" value={browser.timezone} />
          <DetailRow label="Online" value={formatBoolean(browser.online)} />
          <DetailRow label="Viewport" value={formatDimensions(browser.viewport)} />
          <DetailRow label="Screen" value={formatDimensions(browser.screen)} />
          {connection ? <DetailRow label="Connection estimate" value={connection} /> : null}
          <DetailRow label="Local storage" value={localStorageResult} />
          <DetailRow
            label="Hardware"
            value={hardware.length > 0 ? hardware.join(' · ') : undefined}
          />
          <DetailRow label="Max touch points" value={browser.maxTouchPoints} />
        </ReportSection>

        <NetworkReport diagnostics={diagnostics} useUtc={useUtc} />

        {styleDiagnostics && styleDiagnostics.styledComponents.length > 0 ? (
          <StyledComponentsReport sheets={styleDiagnostics.styledComponents} />
        ) : null}
      </Grid>

      <VStack gap={3} xstyle={layoutStyles.shrinkable}>
        <RequestPerformanceReport
          diagnosticsCompletedAt={diagnostics.generatedAt}
          diagnosticsStartedAt={diagnostics.startedAt}
          history={network.requestHistory}
          useUtc={useUtc}
        />

        <VStack gap={2} xstyle={layoutStyles.shrinkable}>
          <Heading hasCapsize level={2} weight="semibold" xstyle={layoutStyles.heading1}>
            Listen connection tests
          </Heading>
          <Grid
            data-testid="diagnostics-listen-connections"
            gap={3}
            xstyle={[layoutStyles.shrinkable, styles.twoColumns]}
          >
            <StudioCard border data-testid="diagnostics-listen-connection" padding={4} radius={2}>
              <ListenReport result={network.listen.first} title="First connection" />
            </StudioCard>
            <StudioCard border data-testid="diagnostics-listen-connection" padding={4} radius={2}>
              <ListenReport
                result={network.listen.secondWhileFirstOpen}
                title="Second connection while first is open"
              />
            </StudioCard>
          </Grid>
        </VStack>

        <VStack gap={2} xstyle={layoutStyles.shrinkable}>
          <Heading hasCapsize level={2} weight="semibold" xstyle={layoutStyles.heading1}>
            API request tests
          </Heading>
          <VStack gap={2} xstyle={layoutStyles.shrinkable}>
            {network.requests.map((request) => (
              <StudioCard border key={request.path} padding={3} radius={2}>
                <HStack
                  gap={3}
                  justify="between"
                  xstyle={[layoutStyles.shrinkable, styles.requestRow]}
                >
                  <VStack gap={2} xstyle={[layoutStyles.shrinkable, layoutStyles.grow]}>
                    <Text as="div" hasCapsize type="label" weight="semibold">
                      <span {...stylex.props(styles.code)}>{request.path}</span>
                    </Text>
                    {request.detail || request.error ? (
                      <Text as="div" hasCapsize type="supporting">
                        {request.detail || request.error}
                      </Text>
                    ) : null}
                  </VStack>
                  <HStack align="center" gap={3} xstyle={layoutStyles.shrinkable}>
                    <Text as="div" hasCapsize type="supporting">
                      {formatMilliseconds(request.durationMs)}
                    </Text>
                    <StatusBadge status={request.status} />
                  </HStack>
                </HStack>
              </StudioCard>
            ))}
          </VStack>
        </VStack>
      </VStack>
    </VStack>
  )
}

function ReportSection({
  action,
  children,
  testId,
  title,
}: {
  action?: ReactNode
  children: ReactNode
  testId?: string
  title: string
}) {
  return (
    <StudioCard border data-testid={testId} padding={4} radius={2}>
      <VStack gap={5} xstyle={layoutStyles.shrinkable}>
        <HStack xstyle={[layoutStyles.shrinkable, styles.sectionHeader]}>
          <Heading hasCapsize level={2} weight="semibold" xstyle={layoutStyles.heading1}>
            {title}
          </Heading>
          {action ? <div {...stylex.props(styles.sectionAction)}>{action}</div> : null}
        </HStack>
        <VStack gap={3} xstyle={layoutStyles.shrinkable}>
          {children}
        </VStack>
      </VStack>
    </StudioCard>
  )
}

function DetailRow({
  label,
  monospace,
  truncate,
  value,
  wideLabel,
}: {
  label: ReactNode
  monospace?: boolean
  truncate?: boolean
  value?: ReactNode
  wideLabel?: boolean
}) {
  const displayValue = value === undefined || value === '' ? 'Unknown' : value

  return (
    <HStack gap={3} justify="between" xstyle={layoutStyles.shrinkable}>
      <div {...stylex.props(layoutStyles.shrinkable, wideLabel ? styles.wideLabel : styles.label)}>
        <Text as="div" hasCapsize type="supporting">
          {label}
        </Text>
      </div>
      <div
        title={truncate && typeof displayValue === 'string' ? displayValue : undefined}
        {...stylex.props(layoutStyles.shrinkable, styles.value)}
      >
        <Text
          as="div"
          color="primary"
          hasCapsize
          hasTruncateTooltip={false}
          maxLines={truncate ? 1 : undefined}
          type="supporting"
        >
          {monospace ? <span {...stylex.props(styles.code)}>{displayValue}</span> : displayValue}
        </Text>
      </div>
    </HStack>
  )
}

// Every styled-components runtime on the page owns one `<style data-styled>` sheet, so a second
// sheet means a plugin bundled or inlined its own copy instead of using the peer dependency.
function StyledComponentsReport({sheets}: {sheets: StyleSheetDiagnostic[]}) {
  const versions = Array.from(new Set(sheets.map((sheet) => sheet.version ?? 'unknown version')))
  const ruleCount = sheets.reduce((sum, sheet) => sum + sheet.ruleCount, 0)
  const sizeBytes = sheets.every((sheet) => sheet.sizeBytes !== undefined)
    ? sheets.reduce((sum, sheet) => sum + (sheet.sizeBytes ?? 0), 0)
    : undefined
  const multipleRuntimes = sheets.length > 1

  return (
    <ReportSection testId="diagnostics-styled-components" title="styled-components">
      <DetailRow
        label={versions.length > 1 ? 'Versions' : 'Version'}
        monospace
        value={versions.join(', ')}
      />
      <DetailRow
        label={<span {...stylex.props(styles.code)}>{'<style data-styled>'}</span>}
        wideLabel
        value={
          multipleRuntimes ? (
            <HStack align="center" gap={2} justify="end" xstyle={layoutStyles.shrinkable}>
              {sheets.length}
              <Badge label="Expected 1" variant="warning" />
            </HStack>
          ) : (
            sheets.length
          )
        }
      />
      <DetailRow label="CSS rules inserted by JS" value={ruleCount.toLocaleString()} wideLabel />
      <DetailRow label="CSS size inserted by JS" value={formatByteSize(sizeBytes)} wideLabel />
      {multipleRuntimes ? (
        <Text
          as="div"
          data-testid="diagnostics-styled-components-sheets"
          hasCapsize
          type="supporting"
        >
          {sheets
            .map(
              (sheet) =>
                `${sheet.version ?? 'unknown version'}: ${sheet.ruleCount.toLocaleString()} rules, ${formatByteSize(sheet.sizeBytes) ?? 'unknown size'}`,
            )
            .join(' · ')}
        </Text>
      ) : null}
    </ReportSection>
  )
}

function formatListenerCount(count: number | undefined): string | undefined {
  if (count === undefined) return undefined
  const formatted = count.toLocaleString()
  return count > LISTENER_WARNING_THRESHOLD ? `${formatted} (high)` : formatted
}

function NetworkReport({
  diagnostics,
  useUtc,
}: Pick<DiagnosticsReportProps, 'diagnostics'> & {useUtc: boolean}) {
  const {geoIpCountry, listeners, protocol, requestHistory, shard} = diagnostics.network
  const timing = protocol.resourceTiming
  const trackingStartedAt = requestHistory.sessionSummary.startedAt
  const protocolValue =
    protocol.protocol === 'unknown' ? DIAGNOSTIC_STATUS_LABELS[protocol.status] : protocol.protocol

  return (
    <ReportSection testId="diagnostics-network" title="Network">
      <DetailRow label="Protocol" monospace value={protocolValue} />
      <DetailRow label="Open listeners" value={formatListenerCount(listeners?.open)} />
      <DetailRow label="Peak listeners" value={formatListenerCount(listeners?.peak)} />
      <DetailRow
        label="Session requests"
        value={requestHistory.sessionSummary.totalRequests.toLocaleString()}
      />
      <DetailRow label="Ping TTFB" value={formatMilliseconds(timing?.requestToFirstByteMs)} />
      <DetailRow label="Shard" monospace value={shard} />
      <DetailRow label="GeoIP country" monospace value={geoIpCountry ?? undefined} />
      <DetailRow label="Tracking started" value={formatHeaderTime(trackingStartedAt, useUtc)} />
      <DetailRow
        label="Tab open"
        value={formatElapsedDuration(trackingStartedAt, diagnostics.generatedAt)}
      />
      {timing && timing.dnsMs > 0 ? (
        <DetailRow label="DNS" value={formatMilliseconds(timing.dnsMs)} />
      ) : null}
      {timing && timing.connectionMs > 0 ? (
        <DetailRow label="Connection" value={formatMilliseconds(timing.connectionMs)} />
      ) : null}
      {timing && timing.secureConnectionMs > 0 ? (
        <DetailRow label="TLS" value={formatMilliseconds(timing.secureConnectionMs)} />
      ) : null}
      {protocol.error ? (
        <Text as="div" hasCapsize type="supporting">
          {protocol.error}
        </Text>
      ) : null}
    </ReportSection>
  )
}

function ListenReport({
  result,
  title,
}: {
  result: StudioDiagnostics['network']['listen']['first']
  title: string
}) {
  return (
    <VStack gap={5} xstyle={layoutStyles.shrinkable}>
      <HStack align="center" gap={2} wrap="wrap" xstyle={layoutStyles.shrinkable}>
        <Text as="div" hasCapsize type="label" weight="semibold">
          {title}
        </Text>
        <StatusBadge status={result.status} />
      </HStack>
      <MetricGrid
        gap={3}
        metrics={[
          {
            label: 'Open event',
            value: formatMilliseconds(result.openMs),
          },
          {
            label: 'Welcome event',
            value: formatMilliseconds(result.welcomeMs),
          },
          {
            label: 'Total',
            value: formatMilliseconds(result.durationMs),
          },
        ]}
      />
      {result.error ? (
        <Text as="div" hasCapsize type="supporting">
          {result.error}
        </Text>
      ) : null}
    </VStack>
  )
}

interface MetricProps {
  label: string
  value?: string
}

function MetricGrid({gap = 5, metrics}: {gap?: 3 | 5; metrics: MetricProps[]}) {
  return (
    <Grid gap={gap} xstyle={[layoutStyles.shrinkable, styles.metricColumns]}>
      {metrics.map((metric, index) => (
        <Metric {...metric} align={getMetricAlignment(index)} key={metric.label} />
      ))}
    </Grid>
  )
}

function getMetricAlignment(index: number): TextAlign {
  const column = index % 3
  if (column === 1) return 'center'
  if (column === 2) return 'end'
  return 'start'
}

function Metric({align, label, value}: MetricProps & {align: TextAlign}) {
  const alignStyle = styles[`metric${align}`]

  return (
    <VStack gap={2} xstyle={layoutStyles.shrinkable}>
      <Text as="div" hasCapsize type="supporting" xstyle={alignStyle}>
        {label}
      </Text>
      <Text as="div" hasCapsize type="label" weight="semibold" xstyle={alignStyle}>
        {value ?? 'Unknown'}
      </Text>
    </VStack>
  )
}

function StatusBadge({status}: {status: DiagnosticStatus}) {
  return <Badge label={DIAGNOSTIC_STATUS_LABELS[status]} variant={getStatusVariant(status)} />
}

function getStatusVariant(status: DiagnosticStatus): BadgeVariant {
  if (status === 'success') return 'success'
  if (status === 'timeout') return 'warning'
  if (status === 'error') return 'error'
  return 'neutral'
}

function formatHeaderTime(value: string, useUtc: boolean): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  if (!useUtc) return date.toLocaleTimeString()

  return date.toLocaleTimeString([], {
    hour: '2-digit',
    hourCycle: 'h23',
    minute: '2-digit',
    second: '2-digit',
    timeZone: 'UTC',
  })
}

function formatMilliseconds(value?: number): string | undefined {
  return formatOptional(value, (milliseconds) => `${Math.round(milliseconds).toLocaleString()} ms`)
}

function formatByteSize(value?: number): string | undefined {
  if (value === undefined || !Number.isFinite(value) || value < 0) return undefined

  const unitIndex = Math.min(
    Math.max(0, Math.floor(Math.log(Math.max(value, 1)) / Math.log(1_000))),
    BYTE_UNITS.length - 1,
  )
  const amount = value / 1_000 ** unitIndex

  return `${amount.toLocaleString(undefined, {maximumFractionDigits: 2})} ${BYTE_UNITS[unitIndex]}`
}

function formatElapsedDuration(start: string, end: string): string | undefined {
  const durationMs = new Date(end).getTime() - new Date(start).getTime()
  if (!Number.isFinite(durationMs) || durationMs < 0) return undefined

  const totalSeconds = Math.floor(durationMs / 1_000)
  const days = Math.floor(totalSeconds / 86_400)
  const hours = Math.floor((totalSeconds % 86_400) / 3_600)
  const minutes = Math.floor((totalSeconds % 3_600) / 60)
  const seconds = totalSeconds % 60

  return [
    days > 0 ? `${days}d` : undefined,
    hours > 0 ? `${hours}h` : undefined,
    minutes > 0 ? `${minutes}m` : undefined,
    days === 0 && hours === 0 ? `${seconds}s` : undefined,
  ]
    .filter(Boolean)
    .join(' ')
}

function formatDimensions(value?: {height: number; width: number}): string | undefined {
  return value ? `${value.width} × ${value.height}` : undefined
}

function formatBoolean(value: boolean | undefined): string | undefined {
  return value === undefined ? undefined : value ? 'Yes' : 'No'
}

function formatEnabled(value: boolean | undefined): string | undefined {
  return value === undefined ? undefined : value ? 'Enabled' : 'Disabled'
}

function formatStorageResult(
  result: NonNullable<StudioDiagnostics['browser']['localStorage']>,
): string {
  const labels: Record<(typeof result)['status'], string> = {
    error: 'Blocked',
    success: 'Enabled',
    unsupported: 'Unsupported',
  }
  const label = labels[result.status]
  return result.error ? `${label}: ${result.error}` : label
}

function formatOptional<T>(value: T | undefined, format: (value: T) => string): string | undefined {
  return value === undefined ? undefined : format(value)
}
