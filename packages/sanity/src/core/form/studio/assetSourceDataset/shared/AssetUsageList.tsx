import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type Asset as AssetType, type SanityDocument} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useMemo} from 'react'
import {IntentLink} from 'sanity/router'

import {StudioCard} from '../../../../astryx'
import {useSchema} from '../../../../hooks/useSchema'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {Translate} from '../../../../i18n/Translate'
import {Preview} from '../../../../preview/components/Preview'

const styles = stylex.create({
  heading: {
    marginBottom: primitives['--sanity-space-1'],
    marginTop: primitives['--sanity-space-2'],
    paddingBottom: primitives['--sanity-space-2'],
  },
})

export const AssetUsageList = ({
  asset,
  assetType,
  referringDocuments,
}: {
  asset: AssetType
  assetType: 'image' | 'file'
  referringDocuments: SanityDocument[]
}) => {
  const {t} = useTranslation()
  const count = referringDocuments.length
  return (
    <>
      <StudioCard borderBottom={count > 0} xstyle={styles.heading}>
        <Text as="h2" color="inherit" hasCapsize type="label">
          <Translate
            t={t}
            i18nKey={`asset-source.usage-list.documents-using-${assetType}`}
            context={asset.originalFilename ? 'named' : 'unnamed'}
            values={{filename: asset.originalFilename, count}}
          />
        </Text>
      </StudioCard>
      {referringDocuments.map((document: SanityDocument) => (
        <DocumentLink key={document._id} document={document} />
      ))}
    </>
  )
}

const DocumentLink = ({document}: {document: SanityDocument}) => {
  const schema = useSchema()
  const params = useMemo(() => ({id: document._id, type: document._type}), [document])

  return (
    <StudioCard as={IntentLink} intent="edit" params={params} radius={2} data-as="a" tabIndex={0}>
      <HStack align="center" gap={2}>
        <Preview
          layout="default"
          value={{_type: 'reference', _ref: document._id}}
          schemaType={schema.get(document._type)!}
        />
      </HStack>
    </StudioCard>
  )
}
