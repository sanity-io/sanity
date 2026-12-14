import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import startCase from 'lodash-es/startCase.js'

import {IncomingReferencesList} from './IncomingReferencesList'
import {type IncomingReferencesOptions} from './types'

const styles = stylex.create({
  header: {
    paddingBlock: primitives['--sanity-space-2'],
  },
  label: {
    paddingBlock: primitives['--sanity-space-1'],
  },
})

/**
 * @beta
 */
export function IncomingReferencesDecoration(
  props: IncomingReferencesOptions & {
    name: string
    title?: string
    description?: string
  },
) {
  const {
    onLinkDocument,
    actions,
    filter,
    filterParams,
    name,
    creationAllowed = true,
    types,
    title,
    description,
  } = props

  return (
    <VStack gap={2}>
      <div {...stylex.props(styles.header)}>
        <VStack gap={3}>
          <HStack align="center" xstyle={styles.label}>
            <Text as="label" hasCapsize type="label">
              {title || startCase(name)}
            </Text>
          </HStack>

          {description && (
            <Text as="div" color="secondary" hasCapsize type="supporting">
              {description}
            </Text>
          )}
        </VStack>
      </div>
      <IncomingReferencesList
        name={name}
        types={types}
        onLinkDocument={onLinkDocument}
        actions={actions}
        filter={filter}
        filterParams={filterParams}
        creationAllowed={creationAllowed}
      />
    </VStack>
  )
}
