import {type Asset as AssetType, type SanityDocument} from '@sanity/types'
import {Box, Flex, Text} from '@sanity/ui'
import {useMemo} from 'react'
import {useIntentLink} from 'sanity/router'

import {SelectableCard} from '../../../../../ui-components/selectableCard/SelectableCard'
import {useSchema} from '../../../../hooks/useSchema'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {Translate} from '../../../../i18n/Translate'
import {Preview} from '../../../../preview/components/Preview'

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
      <Box tone="default" borderBottom={count > 0} marginTop={2} paddingBottom={2} marginBottom={1}>
        <Text size={1} as="h2" weight="medium" trim={true}>
          <Translate
            t={t}
            i18nKey={`asset-source.usage-list.documents-using-${assetType}`}
            context={asset.originalFilename ? 'named' : 'unnamed'}
            values={{filename: asset.originalFilename, count}}
          />
        </Text>
      </Box>
      {referringDocuments.map((document: SanityDocument) => (
        <DocumentLink key={document._id} document={document} />
      ))}
    </>
  )
}

const DocumentLink = ({document}: {document: SanityDocument}) => {
  const schema = useSchema()
  const params = useMemo(() => ({id: document._id, type: document._type}), [document])

  const {href, onClick} = useIntentLink({intent: 'edit', params})

  return (
    <SelectableCard as="a" href={href} onClick={onClick} radius={2} data-as="a" tabIndex={0}>
      <Flex alignItems="center" gap={2}>
        <Preview
          layout="default"
          value={{_type: 'reference', _ref: document._id}}
          schemaType={schema.get(document._type)!}
        />
      </Flex>
    </SelectableCard>
  )
}
