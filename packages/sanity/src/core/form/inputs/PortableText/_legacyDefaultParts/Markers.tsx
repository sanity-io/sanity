import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {type FormNodeValidation} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'

import {TextWithTone} from '../../../../components/textWithTone/TextWithTone'
import {type PortableTextMarker, type RenderCustomMarkers} from '../../../types/_transitional'
import {useFormBuilder} from '../../../useFormBuilder'

const styles = stylex.create({
  icon: {
    marginRight: primitives['--sanity-space-2'],
  },
  iconNotLast: {
    marginBottom: primitives['--sanity-space-2'],
  },
  markers: {
    marginTop: primitives['--sanity-space-3'],
  },
})

export interface MarkersProps {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  markers: PortableTextMarker[]
  validation: FormNodeValidation[]
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  renderCustomMarkers?: RenderCustomMarkers
}

const VALIDATION_ICON = {
  error: ErrorOutlineIcon,
  warning: WarningOutlineIcon,
  info: InfoOutlineIcon,
} as const

const ICON_COLOR = {
  error: 'error',
  warning: 'warning',
  info: 'secondary',
} as const

const TEXT_TONE = {
  error: 'critical',
  warning: 'caution',
  info: 'neutral',
} as const

export function DefaultMarkers(props: MarkersProps) {
  const {markers, validation, renderCustomMarkers} = props
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const {CustomMarkers} = useFormBuilder().__internal.components

  if (markers.length === 0 && validation.length === 0) {
    return null
  }

  return (
    <VStack gap={1}>
      {validation.length > 0 &&
        validation.map(({message, level}, index) => (
          <HStack key={`validationItem-${index}`}>
            <div
              {...stylex.props(styles.icon, index + 1 !== validation.length && styles.iconNotLast)}
            >
              <Icon
                color={ICON_COLOR[level]}
                icon={VALIDATION_ICON[level]}
                size="md"
                style={{margin: '-0.375rem'}}
              />
            </div>
            <div>
              <TextWithTone size={1} tone={TEXT_TONE[level]}>
                {message || 'Error'}
              </TextWithTone>
            </div>
          </HStack>
        ))}

      {markers.length > 0 && (
        <div {...stylex.props(validation.length > 0 && styles.markers)}>
          {renderCustomMarkers && renderCustomMarkers(markers)}
          {!renderCustomMarkers && <CustomMarkers markers={markers} />}
        </div>
      )}
    </VStack>
  )
}
