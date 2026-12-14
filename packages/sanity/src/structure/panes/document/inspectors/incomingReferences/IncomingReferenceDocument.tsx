import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {motion} from 'motion/react'
import {type SanityDocument} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {StudioCard} from '../../../../../core/astryx'
import {useSchema} from '../../../../../core/hooks/useSchema'
import {getReferencePaths} from '../../../../../core/util/getReferencePaths'
import {IncomingReferencePreview} from '../../../../components/incomingReferencesDecoration/IncomingReferencePreview'
import {structureLocaleNamespace} from '../../../../i18n'

const layoutStyles = stylex.create({
  layout1: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  fadeIn: {
    alignItems: 'center',
    display: 'flex',
    gap: primitives['--sanity-space-1'],
  },
})

export const IncomingReferenceDocument = (props: {
  document: SanityDocument
  referenceToId: string
}) => {
  const {t} = useTranslation(structureLocaleNamespace)
  const {document, referenceToId} = props
  const referencePaths = getReferencePaths(document, referenceToId)
  const schema = useSchema()

  const schemaType = schema.get(document._type)
  if (!schemaType)
    return (
      <StudioCard radius={2} tone="critical">
        <VStack paddingBlock={5} paddingInline={3}>
          <Text type="supporting" color="inherit" as="div" hasCapsize>
            {t('incoming-references-pane.schema-type-not-found', {type: document._type})}
          </Text>
        </VStack>
      </StudioCard>
    )

  return (
    <StudioCard radius={2} tone="default">
      <motion.div
        {...stylex.props(layoutStyles.fadeIn)}
        initial={{opacity: 0}}
        animate={{opacity: 1}}
      >
        <VStack xstyle={layoutStyles.layout1}>
          <IncomingReferencePreview type={schemaType} value={document} path={referencePaths[0]} />
        </VStack>
      </motion.div>
    </StudioCard>
  )
}
