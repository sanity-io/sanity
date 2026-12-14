import {EarthAmericasIcon} from '@sanity/icons/EarthAmericas'
import * as stylex from '@stylexjs/stylex'
import noop from 'lodash-es/noop.js'
import {type ReactNode} from 'react'

import {Box, Icon, Inline, Text} from '../../../../kit'
import {Button} from '../../../../ui-components/button/Button'
import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import useDialogTimeZone from '../../../hooks/useDialogTimeZone'
import {type TimeZoneScope, useTimeZone} from '../../../hooks/useTimeZone'

// The element query is the marker: the small button shows below 600px, the large one from there
const styles = stylex.create({
  small: {
    display: {
      default: 'block',
      [stylex.when.ancestor(':is([data-eq-min~="2"])')]: 'none',
    },
  },
  large: {
    display: {
      default: 'none',
      [stylex.when.ancestor(':is([data-eq-min~="2"])')]: 'block',
    },
  },
})

/**
 * @internal
 */
export interface TimeZoneButtonZoneProps {
  useElementQueries?: boolean
  timeZoneScope: TimeZoneScope
  allowTimeZoneSwitch?: boolean
  tooltipContent: ReactNode
}

/**
 * Shows the time zone selected for a scope, and opens the dialog that changes it when
 * `allowTimeZoneSwitch` is on.
 *
 * @internal
 */
export const TimeZoneButton = (props: TimeZoneButtonZoneProps) => {
  const {useElementQueries, timeZoneScope, allowTimeZoneSwitch = true, tooltipContent} = props
  const {timeZone} = useTimeZone(timeZoneScope)
  const {DialogTimeZone, dialogProps, dialogTimeZoneShow} = useDialogTimeZone(timeZoneScope)

  return (
    <>
      {/* Dialog */}
      {DialogTimeZone && <DialogTimeZone {...dialogProps} />}

      <Tooltip
        content={
          <Box flexBasis="0%" flexGrow={1} padding={1}>
            <Text size={1} as="div" trim={true}>
              {tooltipContent}
            </Text>
          </Box>
        }
        portal
      >
        <div>
          {/*
          If `useElementQueries` is enabled, dates will be conditionally toggled at different element
          breakpoints - provided this `<TimeZoneButtonZone>` is wrapped in a `<TimeZoneButtonZoneElementQuery>` component.
        */}
          {useElementQueries ? (
            <>
              <Box xstyle={styles.small}>
                {allowTimeZoneSwitch ? (
                  <Button
                    data-testid="timezone-button"
                    icon={EarthAmericasIcon}
                    mode="bleed"
                    readOnly={!allowTimeZoneSwitch}
                    onClick={allowTimeZoneSwitch ? dialogTimeZoneShow : noop}
                    text={`${timeZone.city}`}
                  />
                ) : (
                  <Inline gap={2} padding={2}>
                    <Icon size={1} muted icon={EarthAmericasIcon} style={{margin: '-0.375rem'}} />
                    <Text
                      weight={'medium'}
                      size={1}
                      as="div"
                      trim={true}
                    >{`${timeZone.city}`}</Text>
                  </Inline>
                )}
              </Box>
              <Box xstyle={styles.large}>
                {allowTimeZoneSwitch ? (
                  <Button
                    data-testid="timezone-button"
                    icon={EarthAmericasIcon}
                    mode="bleed"
                    readOnly={!allowTimeZoneSwitch}
                    onClick={allowTimeZoneSwitch ? dialogTimeZoneShow : noop}
                    text={`${timeZone.alternativeName} (${timeZone.namePretty})`}
                  />
                ) : (
                  <Inline gap={2} padding={2}>
                    <Icon size={1} muted icon={EarthAmericasIcon} style={{margin: '-0.375rem'}} />
                    <Text
                      weight={'medium'}
                      size={1}
                      as="div"
                      trim={true}
                    >{`${timeZone.alternativeName} (${timeZone.namePretty})`}</Text>
                  </Inline>
                )}
              </Box>
            </>
          ) : (
            <>
              {allowTimeZoneSwitch ? (
                <Button
                  icon={EarthAmericasIcon}
                  mode="bleed"
                  readOnly={!allowTimeZoneSwitch}
                  onClick={allowTimeZoneSwitch ? dialogTimeZoneShow : noop}
                  text={`${timeZone.alternativeName} (${timeZone.namePretty})`}
                />
              ) : (
                <Inline gap={2} padding={2}>
                  <Icon size={1} muted icon={EarthAmericasIcon} style={{margin: '-0.375rem'}} />
                  <Text
                    weight={'medium'}
                    size={1}
                    as="div"
                    trim={true}
                  >{`${timeZone.alternativeName} (${timeZone.namePretty})`}</Text>
                </Inline>
              )}
            </>
          )}
        </div>
      </Tooltip>
    </>
  )
}
