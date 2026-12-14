import {Box, Text} from '../../../kit'
import {useTranslation} from '../../i18n/hooks/useTranslation'

export function FilterNoMatches(props: {filter: string; variantsEnabled?: boolean}) {
  const {t} = useTranslation()

  return (
    // With variants, 4px top like the menu lists, so the message is 8px below the search field as
    // the first row is
    <Box paddingX={3} paddingTop={props.variantsEnabled ? 1 : 0} paddingBottom={2}>
      <Box data-testid="perspective-filter-no-matches" padding={2}>
        <Text muted size={1} trim={false}>
          {t('navbar.filter.no-matches', {filter: props.filter})}
        </Text>
      </Box>
    </Box>
  )
}
