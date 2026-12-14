import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {EarthAmericasIcon} from '@sanity/icons/EarthAmericas'
import * as stylex from '@stylexjs/stylex'
import noop from 'lodash-es/noop.js'
import {type ReactNode} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import useDialogTimeZone from '../../../hooks/useDialogTimeZone'
import {type TimeZoneScope, useTimeZone} from '../../../hooks/useTimeZone'

const styles = stylex.create({
  tooltipContent: {
    flexBasis: '0%',
    flexGrow: 1,
    padding: primitives['--sanity-space-1'],
  },
  // The small button shows until the element is 900px wide (the third breakpoint of the theme),
  // the large one from there
  small: {
    display: {
      'default': 'block',
      '@container (min-width: 900px)': 'none',
    },
  },
  large: {
    display: {
      'default': 'none',
      '@container (min-width: 900px)': 'block',
    },
  },
  readOnly: {
    padding: primitives['--sanity-space-2'],
  },
  icon: {
    color: 'var(--card-muted-fg-color)',
    margin: '-0.375rem',
  },
})

/**
 * The time zone of a scope, read only: its icon and a name.
 */
function TimeZoneLabel(props: {text: string}) {
  return (
    <HStack align="center" gap={2} xstyle={styles.readOnly}>
      <Icon icon={EarthAmericasIcon} size="sm" xstyle={styles.icon} />
      <Text as="div" color="inherit" hasCapsize type="label">
        {props.text}
      </Text>
    </HStack>
  )
}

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
          <div {...stylex.props(styles.tooltipContent)}>
            <Text as="div" color="inherit" hasCapsize type="supporting">
              {tooltipContent}
            </Text>
          </div>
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
              <div {...stylex.props(styles.small)}>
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
                  <TimeZoneLabel text={`${timeZone.city}`} />
                )}
              </div>
              <div {...stylex.props(styles.large)}>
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
                  <TimeZoneLabel text={`${timeZone.alternativeName} (${timeZone.namePretty})`} />
                )}
              </div>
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
                <TimeZoneLabel text={`${timeZone.alternativeName} (${timeZone.namePretty})`} />
              )}
            </>
          )}
        </div>
      </Tooltip>
    </>
  )
}
