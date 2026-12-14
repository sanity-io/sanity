/* oxlint-disable i18next/no-literal-string */
import {generateHelpUrl} from '@sanity/generate-help-url'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {type SchemaValidationProblemGroup} from '@sanity/types'
import {Text, VStack, Flex, Box, type TextProps, Icon, Link} from '@sanity/ui'
import capitalize from 'lodash-es/capitalize.js'
import {Fragment, useMemo} from 'react'

import {getTypeInfo} from './getTypeInfo'
import {errorMessageText, segmentSpan} from './SchemaProblemGroups.css'

const TONES: Record<'error' | 'warning', TextProps['tone']> = {
  error: 'critical',
  warning: 'caution',
}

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
    <VStack as="ul" gap={4}>
      {items.map(({group, problem}, i) => {
        const isError = problem.severity === 'error'
        const schemaType = getTypeInfo(group)
        const pathItems = getPathItems(group.path)
        return (
          // oxlint-disable-next-line no-array-index-key
          <Box key={i} border padding={4} radius={2} tone={TONES[problem.severity]}>
            <Flex>
              <Flex marginRight={3}>
                <Icon
                  muted
                  size={1}
                  icon={isError ? ErrorOutlineIcon : WarningOutlineIcon}
                  tone={TONES[problem.severity]}
                  style={{margin: '-0.375rem'}}
                />
              </Flex>

              <Box flexBasis="0%" flexGrow={1}>
                <Text size={1} weight="medium" as="div" trim={true} tone={TONES[problem.severity]}>
                  {schemaType ? (
                    <>
                      {capitalize(schemaType.type)} type "{schemaType.name}"
                    </>
                  ) : null}
                </Text>
              </Box>
            </Flex>
            <Box marginTop={4}>
              <Box border overflow="auto" padding={2}>
                <Flex alignItems="center" gap={2}>
                  {pathItems.map((item, j) => (
                    // oxlint-disable-next-line no-array-index-key
                    <Fragment key={j}>
                      {j > 0 && (
                        <Text muted size={1} as="div" trim={true} tone={TONES[problem.severity]}>
                          &rarr;
                        </Text>
                      )}
                      <Box minWidth="0">
                        <Text
                          title={item}
                          size={1}
                          truncate={1}
                          as="div"
                          trim={true}
                          tone={TONES[problem.severity]}
                        >
                          <code className={segmentSpan}>{item}</code>
                        </Text>
                      </Box>
                    </Fragment>
                  ))}
                </Flex>
              </Box>
            </Box>

            <Box as="ul" marginTop={4}>
              <Box as="li">
                <VStack gap={3}>
                  <Text
                    className={errorMessageText}
                    muted
                    size={1}
                    as="div"
                    trim={true}
                    tone={TONES[problem.severity]}
                  >
                    {problem.message}
                  </Text>

                  {problem.helpId && (
                    <Text size={1} as="div" trim={true}>
                      <Link
                        href={generateHelpUrl(problem.helpId)}
                        openInNewTab
                        underlined={false}
                        style={{color: 'var(--card-link-color)'}}
                      >
                        View documentation &rarr;
                      </Link>
                    </Text>
                  )}
                </VStack>
              </Box>
            </Box>
          </Box>
        )
      })}
    </VStack>
  )
}

function getPathItems(path: SchemaValidationProblemGroup['path']): string[] {
  const items: string[] = []
  for (const segment of path) {
    if (segment.kind === 'type') {
      items.push(
        `${_renderSegmentName(segment.name || `<anonymous ${segment.type}>`)}:${segment.type}`,
      )
    } else if (segment.kind === 'property') {
      items.push(segment.name)
    }
  }
  return items
}

function _renderSegmentName(str: string) {
  if (str?.startsWith('<unnamed_type_@_index')) {
    const parts = str.slice(1, -1).split('_')

    return `[${parts[4]}]`
  }

  return str
}
