import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {ChevronUpIcon} from '@sanity/icons/ChevronUp'
import * as stylex from '@stylexjs/stylex'

import {Flex} from '../../../../../kit'
import {Button} from '../../../../../ui-components/button/Button'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'

const styles = stylex.create({
  rule: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: '0%',
    height: 1,
    backgroundColor: 'var(--card-border-color)',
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
    <Flex alignItems="center" gap={2} data-testid="array-items-toggle">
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
    </Flex>
  )
}
