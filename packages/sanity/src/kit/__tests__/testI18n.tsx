import {type ComponentType, type PropsWithChildren} from 'react'

import {studioDefaultLocaleResources} from '../../core/i18n/bundles/studio'
import {LocaleProviderBase} from '../../core/i18n/components/LocaleProvider'
import {prepareI18n} from '../../core/i18n/i18nConfig'
import {usEnglishLocale} from '../../core/i18n/locales'

/** A wrapper that gives the kit the studio's English strings, for the defaults it translates. */
export async function createI18nWrapper(): Promise<ComponentType<PropsWithChildren>> {
  const {i18next} = prepareI18n({
    dataset: 'test',
    i18n: {bundles: [studioDefaultLocaleResources]},
    name: 'test',
    projectId: 'test',
  })
  await i18next.init()
  await i18next.loadNamespaces(i18next.options.ns as string[])

  return function I18nWrapper({children}) {
    return (
      <LocaleProviderBase
        i18next={i18next}
        locales={[usEnglishLocale]}
        projectId="test"
        workspaceName="test"
      >
        {children}
      </LocaleProviderBase>
    )
  }
}
