import {Icon} from '@astryxdesign/core/Icon'
import {purple, yellow} from '@sanity/color'
import {BoltIcon} from '@sanity/icons/Bolt'
import * as stylex from '@stylexjs/stylex'
import {type RefAttributes} from 'react'

import {Button} from '../../../../../ui-components/button/Button'
import {StudioCard} from '../../../../astryx'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'

const styles = stylex.create({
  bolt: {
    alignItems: 'center',
    display: 'inline-flex',
    justifyContent: 'center',
    position: 'relative',
  },
  centeredStroke: {
    left: '50%',
    position: 'absolute',
    top: '50%',
    transform: 'translate(-50%, -50%)',
  },
})

interface OutlineProps {
  daysLeft: number
  totalDays: number
}

const SvgFilledOutline = ({daysLeft, totalDays}: OutlineProps) => {
  const progress = totalDays - daysLeft

  const percentage = Math.round((progress / totalDays) * 100)
  const radius = 10
  const strokeDasharray = 2 * Math.PI * radius
  const strokeDashOffset = strokeDasharray * ((100 - percentage) / 100)
  const strokeWidth = 1.2
  const size = radius * 2 + strokeWidth

  return (
    <StudioCard>
      <div {...stylex.props(styles.centeredStroke)}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          style={{transform: 'rotate(-90deg)'}}
        >
          <circle
            r={radius}
            cx={size / 2}
            cy={size / 2}
            fill="transparent"
            strokeWidth={strokeWidth}
            stroke={percentage > 75 ? yellow['600'].hex : purple['400'].hex}
          />
          <circle
            r={radius}
            cx={size / 2}
            cy={size / 2}
            fill="transparent"
            strokeWidth={strokeWidth}
            stroke="var(--card-border-color)"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashOffset}
          />
        </svg>
      </div>
    </StudioCard>
  )
}

interface FreeTrialButtonProps extends OutlineProps {
  toggleShowContent: () => void
}

export function FreeTrialButtonTopbar({
  ref,
  toggleShowContent,
  daysLeft,
  totalDays,
}: FreeTrialButtonProps & RefAttributes<HTMLButtonElement>) {
  const {t} = useTranslation()

  return (
    <Button
      mode="bleed"
      onClick={toggleShowContent}
      ref={ref}
      tooltipProps={{
        content: daysLeft
          ? t('free-trial.tooltip.days-count', {count: daysLeft})
          : t('free-trial.tooltip.trial-finished'),
      }}
    >
      <span {...stylex.props(styles.bolt)}>
        <Icon icon={BoltIcon} size="sm" />
        {daysLeft > 0 && <SvgFilledOutline daysLeft={daysLeft} totalDays={totalDays} />}
      </span>
    </Button>
  )
}

export function FreeTrialButtonSidebar({
  ref,
  toggleShowContent,
  daysLeft,
}: Pick<FreeTrialButtonProps, 'toggleShowContent' | 'daysLeft'> &
  RefAttributes<HTMLButtonElement>) {
  const {t} = useTranslation()

  return (
    <Button
      ref={ref}
      icon={BoltIcon}
      justify="flex-start"
      mode="bleed"
      size="large"
      onClick={toggleShowContent}
      text={
        daysLeft
          ? t('user-menu.action.free-trial', {count: daysLeft})
          : t('user-menu.action.free-trial-finished')
      }
    />
  )
}
