import {type ReactNode} from 'react'
import {InlineCode, useTranslation, type TFunction} from 'sanity/i18n'
import {Badge, Box, Flex, PressArea, Text, VStack} from '@sanity/ui'

import {badgeToneProps} from '../../../components/tones'
import {visionLocaleNamespace} from '../../../i18n'
import {cx} from '../../util/cx'
import {type LintSeverity, type QueryLintFinding, splitMessage} from '../../util/groqLint'
import {paramLintLabel} from '../../util/paramLint'
import * as rows from './responseRows.module.css'

function severityLabel(severity: LintSeverity, t: TFunction<'vision'>): string {
  switch (severity) {
    case 'error':
      return t('vision.lint.severity.error')
    case 'warning':
      return t('vision.lint.severity.warning')
    case 'info':
      return t('vision.lint.severity.info')
    case 'hint':
      return t('vision.lint.severity.hint')
    default: {
      const exhaustive: never = severity
      return String(exhaustive)
    }
  }
}

export function severityTone(
  severity: LintSeverity,
): 'critical' | 'caution' | 'primary' | 'default' {
  switch (severity) {
    case 'error':
      return 'critical'
    case 'warning':
      return 'caution'
    case 'info':
      return 'primary'
    case 'hint':
      return 'default'
    default: {
      const exhaustive: never = severity
      return exhaustive
    }
  }
}

export interface LintTabProps {
  findings: QueryLintFinding[]
  /** Called with the finding to show, in the query editor or, for a param's value, in the params */
  onReveal: (finding: QueryLintFinding) => void
  /** Shown above the findings, while there are any */
  action?: ReactNode
}

/**
 * The query editor's lint diagnostics as a list; each one selects its range in the editor, or the
 * value in the params that it is about
 */
export function LintTab({findings, onReveal, action}: LintTabProps) {
  const {t} = useTranslation(visionLocaleNamespace)

  if (findings.length === 0) {
    return (
      <Box padding={3}>
        <Text muted size={1} as="div" trim={true}>
          {t('vision.lint.empty')}
        </Text>
      </Box>
    )
  }

  return (
    <VStack data-testid="vision-lint">
      {action}
      {findings.map((finding) => (
        <PressArea
          className={cx(rows.pressRow, rows.pressRowDivided)}
          data-param={finding.param ? paramLintLabel(finding.param) : undefined}
          data-testid="vision-lint-finding"
          key={`${finding.from}:${finding.to}:${finding.source ?? ''}:${finding.message}`}
          onClick={() => onReveal(finding)}
        >
          <Flex alignItems="flex-start" gap={3}>
            <Box flexShrink={0} paddingTop={1}>
              <Badge
                density="compact"
                {...badgeToneProps(severityTone(finding.severity))}
                text={severityLabel(finding.severity, t)}
              />
            </Box>
            <Box flexBasis="0%" flexGrow={1} minWidth="0">
              <VStack gap={2}>
                <Text size={1} as="div" trim={true}>
                  {splitMessage(finding.message).map((segment, index) =>
                    segment.code ? (
                      <InlineCode key={index}>{segment.text}</InlineCode>
                    ) : (
                      <span key={index}>{segment.text}</span>
                    ),
                  )}
                </Text>
                <Text muted size={0} as="div" trim={true}>
                  {finding.param
                    ? t('vision.lint.position-param', {param: paramLintLabel(finding.param)})
                    : t('vision.lint.position', {line: finding.line, column: finding.column})}
                  {finding.source ? ` · ${finding.source}` : ''}
                </Text>
              </VStack>
            </Box>
          </Flex>
        </PressArea>
      ))}
    </VStack>
  )
}
