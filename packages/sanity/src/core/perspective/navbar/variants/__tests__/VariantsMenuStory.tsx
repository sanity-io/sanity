import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {type ReactNode, useState} from 'react'
import {of} from 'rxjs'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {Button} from '../../../../../ui-components/button/Button'
import {Flex} from '../../../../../ui-kit'
import {useGlobalListenerStore} from '../../../../store/datastores'
import {useResourceCache} from '../../../../store/ResourceCacheProvider'
import {useWorkspace} from '../../../../studio/workspace'
import {
  variantAlphaAudience,
  variantNorwegianMarket,
} from '../../../../variants/__fixtures__/variants.fixture'
import {VariantMark} from '../../../../variants/components/VariantMark'
import {variantsUsEnglishLocaleBundle} from '../../../../variants/i18n'
import {type VariantStore} from '../../../../variants/store/createVariantsStore'
import {type VariantStoreState} from '../../../../variants/store/reducer'
import {VariantsMenu} from '../VariantsMenu'

const LOADED_STATE: VariantStoreState = {
  variants: new Map([
    [variantAlphaAudience._id, variantAlphaAudience],
    [variantNorwegianMarket._id, variantNorwegianMarket],
  ]),
  state: 'loaded',
}

const SEEDED_VARIANTS_STORE: VariantStore = {
  state$: of(LOADED_STATE),
  initialState: LOADED_STATE,
  dispatch: () => undefined,
}

/**
 * `useVariantsStore` keeps one store per workspace and global listener store in the resource
 * cache and only creates a fresh one on a miss, so seeding the cache before the menu mounts is how
 * the fixture variants reach it without a client that can answer the variants query. Runs once
 * per mount, before the children render.
 */
function SeedVariantsStore({children}: {children: ReactNode}) {
  const workspace = useWorkspace()
  const globalListenerStore = useGlobalListenerStore()
  const resourceCache = useResourceCache()
  useState(() => {
    resourceCache.set({
      dependencies: [workspace, globalListenerStore],
      namespace: 'VariantsStore',
      value: SEEDED_VARIANTS_STORE,
    })
    return true
  })

  return children
}

/**
 * The perspective bar's variant picker with two fixture variants and the
 * default variant selected. The menu is opened by the story's `play`
 * function; the harness only sets up the trigger and the seeded store.
 */
export function VariantsMenuStory() {
  return (
    <TestWrapper
      betaFeatures={{variants: {enabled: true}}}
      i18nBundles={[variantsUsEnglishLocaleBundle]}
      schemaTypes={[]}
    >
      <SeedVariantsStore>
        <Flex alignItems="flex-start" justifyContent="flex-end" style={{minHeight: 360}}>
          <VariantsMenu
            trigger={
              <Button
                data-testid="variants-nav-menu-button"
                icon={<VariantMark size="row" />}
                iconRight={ChevronDownIcon}
                mode="bleed"
                text="Default"
              />
            }
          />
        </Flex>
      </SeedVariantsStore>
    </TestWrapper>
  )
}
