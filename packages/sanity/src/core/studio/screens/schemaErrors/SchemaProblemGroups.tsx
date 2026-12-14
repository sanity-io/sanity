/* oxlint-disable i18next/no-literal-string */
import {Breadcrumbs, BreadcrumbItem} from '@astryxdesign/core/Breadcrumbs'
import {Code} from '@astryxdesign/core/Code'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Link} from '@astryxdesign/core/Link'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {generateHelpUrl} from '@sanity/generate-help-url'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {type SchemaValidationProblemGroup} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import capitalize from 'lodash-es/capitalize.js'
import {useMemo} from 'react'

import {StudioCard} from '../../../astryx'
import {getTypeInfo} from './getTypeInfo'

const TONES = {
  error: 'critical',
  warning: 'caution',
} as const

const styles = stylex.create({
  icon: {margin: '-0.375rem'},
  iconWrapper: {marginRight: primitives['--sanity-space-3']},
  grow: {flexBasis: '0%', flexGrow: 1},
  section: {marginTop: primitives['--sanity-space-4']},
  segment: {backgroundColor: 'transparent', padding: 0},
  muted: {color: 'var(--card-muted-fg-color)'},
  message: {whiteSpace: 'pre-line'},
})

export function SchemaProblemGroups(props: {problemGroups: SchemaValidationProblemGroup[]}) {
  const {problemGroups} = props

  const items = useMemo(() => {
    const ret = []

    for (const problemGroup of problemGroups) {
      for (const problem of problemGroup.problems) {
        ret.push({group: problemGroup, problem})
      }
    }

    return ret
  }, [problemGroups])

  return (
    <VStack as="ul" gap={5}>
      {items.map(({group, problem}, i) => {
        const isError = problem.severity === 'error'
        const schemaType = getTypeInfo(group)
        return (
          // oxlint-disable-next-line no-array-index-key
          <StudioCard key={i} border padding={4} radius={2} tone={TONES[problem.severity]}>
            <HStack>
              <HStack xstyle={styles.iconWrapper}>
                <Icon
                  icon={isError ? ErrorOutlineIcon : WarningOutlineIcon}
                  size="md"
                  color={isError ? 'error' : 'warning'}
                  xstyle={styles.icon}
                />
              </HStack>

              <VStack xstyle={styles.grow}>
                <Text type="supporting" weight="medium" as="div" color="inherit" hasCapsize>
                  {schemaType ? (
                    <>
                      {capitalize(schemaType.type)} type "{schemaType.name}"
                    </>
                  ) : null}
                </Text>
              </VStack>
            </HStack>
            <div {...stylex.props(styles.section)}>
              <StudioCard border overflow="auto" padding={2} tone="inherit">
                <Breadcrumbs
                  variant="supporting"
                  separator={
                    <Text type="supporting" as="div" color="inherit" xstyle={styles.muted}>
                      &rarr;
                    </Text>
                  }
                >
                  {group.path.map((segment, j) => {
                    if (segment.kind === 'type') {
                      const text = `${_renderSegmentName(
                        segment.name || `<anonymous ${segment.type}>`,
                      )}:${segment.type}`
                      return (
                        // oxlint-disable-next-line no-array-index-key
                        <BreadcrumbItem key={j}>
                          <span title={text}>
                            <Code color="inherit" size="inherit" xstyle={styles.segment}>
                              {text}
                            </Code>
                          </span>
                        </BreadcrumbItem>
                      )
                    }

                    if (segment.kind === 'property') {
                      return (
                        // oxlint-disable-next-line no-array-index-key
                        <BreadcrumbItem key={j}>
                          <span title={segment.name}>
                            <Code color="inherit" size="inherit" xstyle={styles.segment}>
                              {segment.name}
                            </Code>
                          </span>
                        </BreadcrumbItem>
                      )
                    }

                    return null
                  })}
                </Breadcrumbs>
              </StudioCard>
            </div>

            <VStack as="ul" xstyle={styles.section}>
              <VStack as="li">
                <VStack gap={3}>
                  <Text
                    type="supporting"
                    as="div"
                    color="inherit"
                    xstyle={[styles.muted, styles.message]}
                    hasCapsize
                  >
                    {problem.message}
                  </Text>

                  {problem.helpId && (
                    <Text type="supporting" as="div" hasCapsize>
                      <Link
                        type="inherit"
                        href={generateHelpUrl(problem.helpId)}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{color: 'var(--card-link-color)'}}
                      >
                        View documentation &rarr;
                      </Link>
                    </Text>
                  )}
                </VStack>
              </VStack>
            </VStack>
          </StudioCard>
        )
      })}
    </VStack>
  )
}

function _renderSegmentName(str: string) {
  if (str?.startsWith('<unnamed_type_@_index')) {
    const parts = str.slice(1, -1).split('_')

    return `[${parts[4]}]`
  }

  return str
}
