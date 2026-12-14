import {DocumentIcon} from '@sanity/icons/Document'
import {Box, Flex, Text} from '@sanity/ui'

import {useUnitFormatter} from '../../../../hooks/useUnitFormatter'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {ChangeList} from '../../../diff/components/ChangeList'
import {DiffCard} from '../../../diff/components/DiffCard'
import {DiffTooltip} from '../../../diff/components/DiffTooltip'
import {FromTo} from '../../../diff/components/FromTo'
import {MetaInfo} from '../../../diff/components/MetaInfo'
import {inheritColor} from '../../../diff/components/MetaInfo.css'
import {useRefValue} from '../../../diff/hooks/useRefValue'
import {type DiffComponent, type ObjectDiff} from '../../../types'
import {fileCard, sizeDiff} from './FileFieldDiff.css'
import {getHumanFriendlyBytes, getSizeDiff} from './helpers'
import {type File, type FileAsset} from './types'

export const FileFieldDiff: DiffComponent<ObjectDiff<File>> = ({diff, schemaType}) => {
  const {fromValue, toValue, fields} = diff
  const fromAsset = fromValue?.asset
  const toAsset = toValue?.asset
  const {t} = useTranslation()
  const prev = useRefValue<FileAsset>(fromAsset?._ref)
  const next = useRefValue<FileAsset>(toAsset?._ref)
  const formatUnit = useUnitFormatter({unitDisplay: 'short', maximumFractionDigits: 2})
  const ignoredFields = ['_type', 'media']
  const changedFields = Object.entries(fields)
    .filter(([name, field]) => field.isChanged && !ignoredFields.includes(name))
    .map(([name]) => name)

  const didAssetChange = changedFields.includes('asset')

  const nestedFields = schemaType.fields
    .filter((field) => field.name !== 'asset' && changedFields.includes(field.name))
    .map((field) => field.name)

  const pctDiff = getSizeDiff(prev?.size, next?.size)
  const prevSize = prev?.size && getHumanFriendlyBytes(prev.size, formatUnit)
  const nextSize = next?.size && getHumanFriendlyBytes(next.size, formatUnit)

  const from = prev && (
    <DiffCard as="del" diff={diff} path="asset._ref" className={fileCard}>
      <MetaInfo
        title={prev.originalFilename || t('changes.file.meta-info-fallback-title')}
        icon={DocumentIcon}
      >
        <Text className={inheritColor} size={0} as="div" trim={true}>
          {prevSize}
        </Text>
      </MetaInfo>
    </DiffCard>
  )

  const to = next && (
    <DiffCard as="ins" diff={diff} path="asset._ref" className={fileCard}>
      <MetaInfo
        title={next.originalFilename || t('changes.file.meta-info-fallback-title')}
        icon={DocumentIcon}
      >
        <Flex alignItems="center">
          <Text className={inheritColor} size={0} as="div" trim={true}>
            {nextSize}
          </Text>
          {pctDiff !== 0 && (
            <Box
              className={sizeDiff}
              display="inline-block"
              marginLeft={2}
              padding={1}
              radius={2}
              tone="default"
            >
              <Text
                size={0}
                data-number={pctDiff > 0 ? 'positive' : 'negative'}
                as="div"
                trim={true}
              >
                {pctDiff > 0 ? '+' : '-'}
                {pctDiff}%
              </Text>
            </Box>
          )}
        </Flex>
      </MetaInfo>
    </DiffCard>
  )

  const FileAssetChange = (
    <>
      {/* Removed only */}
      {from && !to && (
        <DiffTooltip diff={diff} path="asset._ref" description={t('changes.removed-label')}>
          {from}
        </DiffTooltip>
      )}

      {/* Removed and added */}
      {from && to && (
        <DiffTooltip diff={diff} path="asset._ref">
          <FromTo from={from} layout="grid" to={to} />
        </DiffTooltip>
      )}

      {/* Added only */}
      {!from && to && (
        <DiffTooltip diff={diff} path="asset._ref" description={t('changes.added-label')}>
          {to}
        </DiffTooltip>
      )}
    </>
  )

  return (
    <>
      {didAssetChange && FileAssetChange}
      {nestedFields.length > 0 && (
        <Box marginTop={didAssetChange ? 4 : 3}>
          <ChangeList diff={diff} schemaType={schemaType} fields={nestedFields} />
        </Box>
      )}
    </>
  )
}
