import {HStack} from '@astryxdesign/core/HStack'
import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {ChevronUpIcon} from '@sanity/icons/ChevronUp'
import * as stylex from '@stylexjs/stylex'

import {Button} from '../../../../../ui-components/button/Button'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'

const styles = stylex.create({
  rule: {
    flex: 1,
    height: '1px',
    backgroundColor: `var(--card-border-color, ${semantic['--sanity-color-surface-default-border']})`,
  },
})

interface ArrayItemsToggleProps {
  expanded: boolean
  onToggle: () => void
  totalCount: number
}

export function ArrayItemsToggle(props: ArrayItemsToggleProps) {
  const {expanded, onToggle, totalCount} = props
  const {t} = useTranslation()

  return (
    <HStack align="center" gap={2} data-testid="array-items-toggle">
      <div {...stylex.props(styles.rule)} />
      <Button
        aria-expanded={expanded}
        iconRight={expanded ? ChevronUpIcon : ChevronDownIcon}
        mode="bleed"
        onClick={onToggle}
        text={
          expanded
            ? t('inputs.array.action.show-fewer-items')
            : t('inputs.array.action.show-all-items', {count: totalCount})
        }
      />
      <div {...stylex.props(styles.rule)} />
    </HStack>
  )
}
