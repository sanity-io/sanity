import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'

import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {releasesLocaleNamespace} from '../../../i18n'
import {getIsScheduledDateInPast} from '../../../util/getIsScheduledDateInPast'
import {type VisibleColumn} from '../../components/Table/types'
import {type TableRelease} from '../ReleasesOverview'

export const ScheduledDraftWarningCell: VisibleColumn<TableRelease>['cell'] = ({
  datum,
  cellProps,
}) => {
  const {t} = useTranslation(releasesLocaleNamespace)
  const hasWarning = datum.state === 'active' && getIsScheduledDateInPast(datum)

  return (
    <HStack
      align="center"
      gap={2}
      paddingInline={2}
      paddingBlock={3}
      {...cellProps}
      data-testid="warning-indicator"
    >
      {hasWarning && (
        <Tooltip
          content={
            <Text as="div" hasCapsize type="supporting">
              {t('passed-intended-publish-date-draft')}
            </Text>
          }
          portal
        >
          <Icon icon={WarningOutlineIcon} color="warning" size="md" style={{margin: '-0.375rem'}} />
        </Tooltip>
      )}
    </HStack>
  )
}
