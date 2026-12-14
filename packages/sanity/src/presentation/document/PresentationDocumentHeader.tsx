import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, use} from 'react'
import {type ObjectSchemaType, type PublishedId} from 'sanity'
import {PresentationDocumentContext} from 'sanity/_singletons'

import {FormRow} from '../../core/form/components/layout/FormRow'
import {type PresentationPluginOptions} from '../types'
import {LocationsBanner} from './LocationsBanner'

const styles = stylex.create({
  locationStack: {
    display: {
      'default': 'flex',
      ':empty': 'none',
    },
    flexDirection: 'column',
    gap: primitives['--sanity-space-2'],
    marginBottom: primitives['--sanity-space-5'],
    minHeight: '2.625rem',
  },
})

export function PresentationDocumentHeader(props: {
  documentId: PublishedId
  version: string | undefined
  options: PresentationPluginOptions
  schemaType: ObjectSchemaType
}): ReactNode {
  const {documentId, options, schemaType, version} = props
  const context = use(PresentationDocumentContext)

  const contextOptions = context?.options || []
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const resolvers = contextOptions.map((o) => o.resolve?.locations || o.locate)
  const hasResolvers = resolvers.some(Boolean)

  if ((context && context.options[0] !== options) || !hasResolvers) {
    return null
  }

  return (
    <FormRow>
      <div {...stylex.props(styles.locationStack)}>
        {contextOptions.map((_options, idx) => (
          <LocationsBanner
            // oxlint-disable-next-line no-array-index-key
            key={idx}
            documentId={documentId}
            options={_options}
            resolvers={resolvers[idx]}
            schemaType={schemaType}
            showPresentationTitle={contextOptions.length > 1}
            version={version}
          />
        ))}
      </div>
    </FormRow>
  )
}
