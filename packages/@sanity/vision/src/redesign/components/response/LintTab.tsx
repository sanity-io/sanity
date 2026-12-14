import {Badge} from '@astryxdesign/core/Badge'
import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {type ReactNode} from 'react'
import {InlineCode, useTranslation, type TFunction} from 'sanity/i18n'

import {visionLocaleNamespace} from '../../../i18n'
import {BADGE_VARIANTS} from '../../../ui/badge'
import {layoutStyles} from '../../../ui/layout'
import {VisionCard} from '../../../ui/VisionCard'
import {VisionText} from '../../../ui/VisionText'
import {type LintSeverity, type QueryLintFinding, splitMessage} from '../../util/groqLint'
import {paramLintLabel} from '../../util/paramLint'
import * as styles from '../redesign.module.css'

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
      <VStack padding={3}>
        <VisionText muted size={1} as="div">
          {t('vision.lint.empty')}
        </VisionText>
      </VStack>
    )
  }

  return (
    <VStack data-testid="vision-lint">
      {action}
      {findings.map((finding) => (
        <VisionCard
          as="button"
          borderBottom
          className={styles.lintFindingButton}
          data-param={finding.param ? paramLintLabel(finding.param) : undefined}
          data-testid="vision-lint-finding"
          key={`${finding.from}:${finding.to}:${finding.source ?? ''}:${finding.message}`}
          onClick={() => onReveal(finding)}
          paddingX={3}
          paddingY={3}
          type="button"
        >
          <HStack align="start" gap={3}>
            <VStack paddingBlockStart={1} xstyle={layoutStyles.noShrink}>
              <Badge
                label={severityLabel(finding.severity, t)}
                variant={BADGE_VARIANTS[severityTone(finding.severity)]}
              />
            </VStack>
            <VStack gap={2} xstyle={layoutStyles.grow}>
              <VisionText size={1} as="div">
                {splitMessage(finding.message).map((segment, index) =>
                  segment.code ? (
                    <InlineCode key={index}>{segment.text}</InlineCode>
                  ) : (
                    <span key={index}>{segment.text}</span>
                  ),
                )}
              </VisionText>
              <VisionText muted size={0} as="div">
                {finding.param
                  ? t('vision.lint.position-param', {param: paramLintLabel(finding.param)})
                  : t('vision.lint.position', {line: finding.line, column: finding.column})}
                {finding.source ? ` · ${finding.source}` : ''}
              </VisionText>
            </VStack>
          </HStack>
        </VisionCard>
      ))}
    </VStack>
  )
}
