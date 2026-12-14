import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {DocumentIcon} from '@sanity/icons/Document'
import * as stylex from '@stylexjs/stylex'
import {useMemo} from 'react'

import {StudioCard} from '../../../../astryx'
import {useUnitFormatter} from '../../../../hooks/useUnitFormatter'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {ChangeList} from '../../../diff/components/ChangeList'
import {DiffCard} from '../../../diff/components/DiffCard'
import {DiffTooltip} from '../../../diff/components/DiffTooltip'
import {FromTo} from '../../../diff/components/FromTo'
import {MetaInfo} from '../../../diff/components/MetaInfo'
import {useRefValue} from '../../../diff/hooks/useRefValue'
import {type DiffComponent, type ObjectDiff} from '../../../types'
import {getHumanFriendlyBytes, getSizeDiff} from './helpers'
import {type File, type FileAsset} from './types'

const styles = stylex.create({
  nested: {
    marginTop: primitives['--sanity-space-3'],
  },
  nestedAfterAsset: {
    marginTop: primitives['--sanity-space-4'],
  },
  sizeDiff: {
    display: 'inline-block',
    marginLeft: primitives['--sanity-space-2'],
  },
  positive: {
    color: semantic['--sanity-color-solid-positive-enabled-bg'],
  },
  negative: {
    color: semantic['--sanity-color-solid-critical-enabled-bg'],
  },
})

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

  const cardStyles = useMemo(() => ({display: 'block', flex: 1}), [])

  const from = prev && (
    <DiffCard as="del" diff={diff} path="asset._ref" style={cardStyles}>
      <MetaInfo
        title={prev.originalFilename || t('changes.file.meta-info-fallback-title')}
        icon={DocumentIcon}
      >
        <Text as="div" color="inherit" hasCapsize size="xsm">
          {prevSize}
        </Text>
      </MetaInfo>
    </DiffCard>
  )

  const to = next && (
    <DiffCard as="ins" diff={diff} path="asset._ref" style={cardStyles}>
      <MetaInfo
        title={next.originalFilename || t('changes.file.meta-info-fallback-title')}
        icon={DocumentIcon}
      >
        <HStack align="center">
          <Text as="div" color="inherit" hasCapsize size="xsm">
            {nextSize}
          </Text>
          {pctDiff !== 0 && (
            <StudioCard radius={2} padding={1} xstyle={styles.sizeDiff}>
              <Text
                as="div"
                color="inherit"
                data-number={pctDiff > 0 ? 'positive' : 'negative'}
                hasCapsize
                size="xsm"
                xstyle={pctDiff > 0 ? styles.positive : styles.negative}
              >
                {pctDiff > 0 ? '+' : '-'}
                {pctDiff}%
              </Text>
            </StudioCard>
          )}
        </HStack>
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
        <div {...stylex.props(didAssetChange ? styles.nestedAfterAsset : styles.nested)}>
          <ChangeList diff={diff} schemaType={schemaType} fields={nestedFields} />
        </div>
      )}
    </>
  )
}
