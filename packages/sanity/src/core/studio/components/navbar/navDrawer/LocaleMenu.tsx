import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {Box, VStack} from '@sanity/ui'
import {useCallback} from 'react'

import {Button} from '../../../../../ui-components/button/Button'
import {useLocale} from '../../../../i18n/hooks/useLocale'

// TODO: re-enable locale selection once schema localization is available
const LOCALE_SELECTION_DISABLED = true

export function LocaleMenu() {
  const {changeLocale, currentLocale, locales} = useLocale()

  if (LOCALE_SELECTION_DISABLED) {
    return null
  }

  if (!locales || locales.length < 2) {
    return null
  }

  return (
    <Box borderTop flexShrink={0} overflow="auto" padding={2}>
      <VStack as="ul" gap={1}>
        {locales.map((item) => (
          <LocaleItem
            key={item.id}
            locale={item}
            changeLocale={changeLocale}
            selectedLocale={currentLocale.id}
          />
        ))}
      </VStack>
    </Box>
  )
}

function LocaleItem(props: {
  locale: {id: string; title: string}
  changeLocale: (lang: string) => void
  selectedLocale: string
}) {
  const {locale, changeLocale, selectedLocale: selectedLang} = props
  const localeId = locale.id
  const onClick = useCallback(() => changeLocale(localeId), [localeId, changeLocale])
  const selected = selectedLang == localeId

  return (
    <Button
      aria-label={locale.title}
      iconRight={selected && <CheckmarkIcon />}
      justify="flex-start"
      mode="bleed"
      onClick={onClick}
      selected={selected}
      size="large"
      text={locale.title}
    />
  )
}
