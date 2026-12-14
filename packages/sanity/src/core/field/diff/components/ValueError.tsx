import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import * as stylex from '@stylexjs/stylex'

import {StudioCard} from '../../../astryx'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {type FieldValueError} from '../../validation'

const styles = stylex.create({
  body: {
    flexBasis: '0%',
    flexGrow: 1,
  },
})

/** @internal */
export function ValueError({error}: {error: FieldValueError}) {
  const {t} = useTranslation()
  return (
    <StudioCard tone="critical" padding={3}>
      <HStack align="start" gap={3}>
        <div>
          <Icon color="inherit" icon={ErrorOutlineIcon} size="md" />
        </div>
        <div {...stylex.props(styles.body)}>
          <Text as="p" color="inherit" hasCapsize type="supporting">
            {t(error.messageKey, {
              expectedType: error.expectedType,
              actualType: error.actualType,
            })}
          </Text>
        </div>
      </HStack>
    </StudioCard>
  )
}
