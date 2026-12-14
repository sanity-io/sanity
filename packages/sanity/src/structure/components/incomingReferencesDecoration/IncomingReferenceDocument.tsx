import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {motion, type Variants} from 'motion/react'
import {useState} from 'react'
import {type SanityDocument} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {StudioCard} from '../../../core/astryx'
import {useSchema} from '../../../core/hooks/useSchema'
import {SanityDefaultPreview} from '../../../core/preview/components/SanityDefaultPreview'
import {getReferencePaths} from '../../../core/util/getReferencePaths'
import {structureLocaleNamespace} from '../../i18n'
import {IncomingReferenceDocumentActions} from './IncomingReferenceDocumentActions'
import {IncomingReferencePreview} from './IncomingReferencePreview'
import {type IncomingReferencesOptions} from './types'

const styles = stylex.create({
  root: {
    display: 'flex',
    alignItems: 'center',
    gap: primitives['--sanity-space-1'],
  },
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  error: {
    paddingBlock: primitives['--sanity-space-4'],
    paddingInline: primitives['--sanity-space-3'],
  },
})

const variants: Variants = {
  initial: {opacity: 0},
  animate: {opacity: 1},
  actionInProgress: {
    opacity: [0.5, 1, 0.5],
    transition: {
      duration: 1.8,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
}
const ErrorCard = ({message}: {message: string}) => (
  <StudioCard border padding={1} radius={2} tone="critical">
    <div {...stylex.props(styles.error)}>
      <Text as="div" color="inherit" hasCapsize type="supporting">
        {message}
      </Text>
    </div>
  </StudioCard>
)

export const IncomingReferenceDocument = (props: {
  document: SanityDocument
  referenceToId: string
  actions: IncomingReferencesOptions['actions']
}) => {
  const {document, referenceToId, actions} = props
  const referencePaths = getReferencePaths(document, referenceToId)
  const [isExecutingAction, setIsExecutingAction] = useState(false)
  const schema = useSchema()
  const type = document?._type
  const {t} = useTranslation(structureLocaleNamespace)

  const schemaType = schema.get(type)

  if (!schemaType)
    return <ErrorCard message={t('incoming-references-input.schema-type-not-found', {type})} />

  return (
    <motion.div
      {...stylex.props(styles.root)}
      initial="initial"
      animate={isExecutingAction ? 'actionInProgress' : 'animate'}
      variants={variants}
    >
      <div {...stylex.props(styles.grow)}>
        {/* In some cases when the document has been recently linked the value we get
          in the listener is not the latest, but a previous value with the document not yet linked, this handles that */}
        {referencePaths.length > 0 ? (
          <IncomingReferencePreview type={schemaType} value={document} path={referencePaths[0]} />
        ) : (
          <SanityDefaultPreview icon={schemaType.icon} layout={'default'} isPlaceholder />
        )}
      </div>

      {actions && actions?.length > 0 && (
        <IncomingReferenceDocumentActions
          document={document}
          actions={actions}
          isExecutingAction={isExecutingAction}
          setIsExecutingAction={setIsExecutingAction}
        />
      )}
    </motion.div>
  )
}
