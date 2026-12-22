import {describe, expect, it} from 'vitest'

import {type PluginOptions} from '../../config/types'
import {defineLocaleResourceBundle} from '../helpers'
import {prepareI18n} from '../i18nConfig'
import {documentEditorLocaleNamespace} from '../localeNamespaces'

const FORM_HIDDEN_KEY = 'document-view.form-view.form-hidden'

async function translateFormHidden(plugins: PluginOptions[] = []) {
  const {source} = prepareI18n({name: 'test', projectId: 'test', dataset: 'test', plugins})
  await source.loadNamespaces([documentEditorLocaleNamespace])
  return source.t(FORM_HIDDEN_KEY, {ns: documentEditorLocaleNamespace})
}

describe('prepareI18n', () => {
  it('provides the document editor strings in a workspace without plugins', async () => {
    expect(await translateFormHidden()).toBe('This form is hidden')
  })

  it('lets a plugin override a document editor string', async () => {
    const override = defineLocaleResourceBundle({
      locale: 'en-US',
      namespace: documentEditorLocaleNamespace,
      resources: {[FORM_HIDDEN_KEY]: 'Nothing to edit here'},
    })

    expect(await translateFormHidden([{name: 'override', i18n: {bundles: [override]}}])).toBe(
      'Nothing to edit here',
    )
  })
})
