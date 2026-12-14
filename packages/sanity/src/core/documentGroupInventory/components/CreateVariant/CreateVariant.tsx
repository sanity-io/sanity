import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {type ReleaseDocument} from '@sanity/client'
import {Card} from '@sanity/ui'
import * as stylex from '@stylexjs/stylex'
import {useSelector} from '@xstate/react'
import {type ComponentType, type ReactNode, useCallback, useEffect, useId, useRef} from 'react'
import {CreateVariantInfoTooltipContext} from 'sanity/_singletons'
import {Box, Text} from 'ui5'
import {type ActorRefFromLogic} from 'xstate'

import {Button} from '../../../../ui-components/button/Button'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../../i18n/localeNamespaces'
import {Translate} from '../../../i18n/Translate'
import {getDefaultVariant} from '../../../perspective/getDefaultVariant'
import {usePerspective} from '../../../perspective/usePerspective'
import {getDocumentVersionVariantId} from '../../../util/getDocumentVersionVariant'
import {type VariantSet} from '../../machines/documentGroupInventoryMachine'
import {
  type VariantCreationBundle,
  type variantCreationMachine,
} from '../../machines/variantCreationMachine'
import {
  type CreateVariantBundleOption,
  getAvailableBundles,
  getBundleKey,
} from './getAvailableBundles'
import {getVariantBaseVersion} from './getVariantBaseVersion'
import {SelectBaseVersion} from './SelectBaseVersion'
import {SelectBundle} from './SelectBundle'
import {SelectVariantDefinition} from './SelectVariantDefinition'

const styles = stylex.create({
  // The inset card holding the form. Its padding is set by the Card.
  createVariantCard: {
    minWidth: 0,
  },

  // The header, the three fields and the actions, one step of the spacing scale apart. The header,
  // the field titles and the selects' borders share one left edge.
  createVariantStack: {
    display: 'flex',
    flexDirection: 'column',
    gap: primitives['--sanity-space-4'],
  },

  // Cancel and Create variant, at the right.
  createVariantActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: primitives['--sanity-space-2'],
  },
})

interface Props {
  variantCreationRef: ActorRefFromLogic<typeof variantCreationMachine>
  /** The document group's versions, in the sets the inventory lists them in. */
  sets: VariantSet[]
  /** The title of the document the variant is created for, shown in the header. */
  documentTitle: ReactNode
  /**
   * Whether Add to offers Published instead of Drafts: in a workspace with drafts off, the
   * variant is created as a published version.
   */
  targetsPublished?: boolean
  /**
   * Whether focus goes to the Create button when the form opens, instead of the Variant select:
   * for a form that opens already filled in, so one Enter or click creates the variant. Create is
   * focused as soon as it can be pressed.
   */
  focusCreate?: boolean
}

const NO_RELEASES: ReadonlyMap<string, ReleaseDocument> = new Map()

const DocumentTitle: ComponentType<{children?: ReactNode; documentTitle?: ReactNode}> = ({
  documentTitle,
}) => {
  return documentTitle
}

/**
 * The Create variant form: an inset card in the Manage versions panel, with three stacked fields
 * (Variant, Add to, Start from). Only Variant starts empty; Add to starts on the current
 * perspective and Start from on the nearest version. Cancel and Escape close it.
 */
export const CreateVariant: ComponentType<Props> = ({
  variantCreationRef,
  sets,
  documentTitle,
  focusCreate = false,
  targetsPublished = false,
}) => {
  const {t} = useTranslation(studioLocaleNamespace)
  const {selectedPerspective, selectedVariants} = usePerspective()
  const cardRef = useRef<HTMLDivElement>(null)
  const variantSelectId = useId()
  const createButtonRef = useRef<HTMLButtonElement>(null)
  // The info buttons whose tooltip is showing
  const shownInfoTooltips = useRef(new Set<string>())
  const setInfoTooltipShown = useCallback((id: string, shown: boolean) => {
    if (shown) shownInfoTooltips.current.add(id)
    else shownInfoTooltips.current.delete(id)
  }, [])

  useEffect(() => {
    // The header button that opened the form is gone, so focus would fall to the page and Escape
    // would not reach the form. Focus moves to the first select instead. A form opened filled in
    // (focusCreate) starts there too, and moves on to Create once Create can be pressed: until
    // then focus stays in the form, so Escape still closes it.
    document.getElementById(variantSelectId)?.focus({preventScroll: true})
  }, [variantSelectId])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const card = cardRef.current
      // Escape closes the form while the focus is in it. While one of its menus or a field's info
      // tooltip is open, that takes the Escape first, and a second Escape closes the form. This
      // listens in the capture phase, so both still read as open when their own handlers close them.
      if (
        event.key === 'Escape' &&
        card?.contains(event.target as Node) &&
        !card.querySelector('[aria-expanded="true"]') &&
        shownInfoTooltips.current.size === 0
      ) {
        variantCreationRef.send({type: 'createVariant.cancel'})
      }
    }
    document.addEventListener('keydown', onKeyDown, true)
    return () => document.removeEventListener('keydown', onKeyDown, true)
  }, [variantCreationRef])

  const variantDefinitions = useSelector(
    variantCreationRef,
    ({context}) => context.variants?.variants,
  )

  const releases = useSelector(variantCreationRef, ({context}) => context.releases?.releases)

  const selectedVariantId = useSelector(
    variantCreationRef,
    ({context}) => context.selectedVariantId,
  )

  const selectedBundle = useSelector(variantCreationRef, ({context}) => context.selectedBundle)

  const selectedBaseId = useSelector(variantCreationRef, ({context}) => context.selectedBaseId)

  const isVariantCreationPending = useSelector(variantCreationRef, (snapshot) =>
    snapshot.matches({active: 'creating'}),
  )

  const existingVariants = sets.flatMap((set) => set.variants)
  const existingVariantIds = new Set(
    existingVariants.flatMap(({document}) => getDocumentVersionVariantId(document) ?? []),
  )

  const variantDefinitionOptions = [...(variantDefinitions?.values() ?? [])]

  // The form starts with no variant; "Create variant" waits for one to be picked.
  // The variant picked in the form, if any.
  const pickedVariantDefinition = variantDefinitions?.get(selectedVariantId ?? '')

  // The variant selected in the studio (the variant pill), read as the perspective reads it.
  // Default is no selected variant.
  const selectedVariantDefinition = variantDefinitions?.get(
    getDefaultVariant(selectedVariants)?._id ?? '',
  )

  // With no variant picked, every draft and release is offered: the Default variant's own draft is
  // not a reason to leave out Drafts.
  const bundleOptions = getAvailableBundles({
    variantId: pickedVariantDefinition?._id,
    releases: releases ?? NO_RELEASES,
    existingVariants: pickedVariantDefinition ? existingVariants : [],
    targetsPublished,
  })

  // Whether the picked variant already has a draft, so Drafts is not offered.
  const draftsTaken =
    typeof pickedVariantDefinition !== 'undefined' &&
    !bundleOptions.some((option) => option.type === 'drafts')

  // Add to starts on the current perspective: the release in view, or Drafts.
  const currentPerspectiveBundle = bundleOptions.find((option) =>
    typeof selectedPerspective === 'object'
      ? option.type === 'release' && option.release._id === selectedPerspective._id
      : option.type === 'drafts',
  )

  const bundle =
    bundleOptions.find(
      (option) =>
        typeof selectedBundle !== 'undefined' &&
        getBundleKey(option) === getBundleKey(selectedBundle),
    ) ??
    currentPerspectiveBundle ??
    // Where the current perspective is not offered, Add to falls back to Drafts. It never falls
    // back to a release: a release nobody picked is a surprising place for a new variant, so
    // with Drafts taken too, Add to stays empty until a release is picked.
    bundleOptions.find((option) => option.type === 'drafts')

  // Until a variant is picked, Variant starts on the selected variant when the document has no
  // version of it in the Add to bundle yet. Where it already has one, Variant stays empty rather
  // than offering a duplicate, also when the user moves Add to onto such a bundle.
  const prefilledVariantDefinition =
    !pickedVariantDefinition &&
    selectedVariantDefinition &&
    bundle &&
    getAvailableBundles({
      variantId: selectedVariantDefinition._id,
      releases: releases ?? NO_RELEASES,
      existingVariants,
      targetsPublished,
    }).some((option) => getBundleKey(option) === getBundleKey(bundle))
      ? selectedVariantDefinition
      : undefined

  const variantDefinition = pickedVariantDefinition ?? prefilledVariantDefinition

  const existingVersions = existingVariants.map(({document}) => document)

  // Start from shows the version the new variant copies: the one picked, or else the version the
  // studio falls back to for the variant and Add to (the variant's own version, then the default
  // in the release, then the default draft and published), selected like any other version.
  const baseVersion =
    existingVersions.find(({_id}) => _id === selectedBaseId) ??
    getVariantBaseVersion({
      variantId: variantDefinition?._id,
      bundle: bundle ? toVariantCreationBundle(bundle) : undefined,
      versions: existingVersions,
    })

  const canCreate =
    typeof variantDefinition !== 'undefined' &&
    typeof bundle !== 'undefined' &&
    !isVariantCreationPending

  // A form that opens filled in focuses Create once it can be pressed: the variant definitions
  // and releases it is filled in from may still be loading when it opens.
  const createFocused = useRef(false)
  useEffect(() => {
    if (!focusCreate || createFocused.current || !canCreate) return
    createFocused.current = true
    createButtonRef.current?.focus({preventScroll: true})
  }, [canCreate, focusCreate])

  const handleSelectBundle = (bundleKey: string) => {
    const option = bundleOptions.find((candidate) => getBundleKey(candidate) === bundleKey)

    if (typeof option !== 'undefined') {
      variantCreationRef.send({
        type: 'createVariant.selectBundle',
        bundle: toVariantCreationBundle(option),
      })
    }
  }

  const handleCreate = () => {
    if (typeof variantDefinition === 'undefined' || typeof bundle === 'undefined') {
      return
    }

    variantCreationRef.send({
      type: 'createVariant.selectVariant',
      variantId: variantDefinition._id,
    })

    variantCreationRef.send({
      type: 'createVariant.selectBundle',
      bundle: toVariantCreationBundle(bundle),
    })

    variantCreationRef.send({
      type: 'createVariant.selectBase',
      baseId: baseVersion?._id,
    })

    variantCreationRef.send({type: 'createVariant.confirm'})
  }

  return (
    <Box flexShrink={0} padding={2}>
      <Card
        border
        className={stylex.props(styles.createVariantCard).className}
        data-testid="create-variant-form"
        padding={4}
        radius={3}
        ref={cardRef}
        tone="transparent"
      >
        <CreateVariantInfoTooltipContext value={setInfoTooltipShown}>
          <div {...stylex.props(styles.createVariantStack)}>
            <Text data-testid="create-variant-header" size={1} weight="medium" as="h2">
              <Translate
                t={t}
                i18nKey="document-group.create-variant.description"
                components={{DocumentTitle}}
                componentProps={{documentTitle}}
              />
            </Text>
            <SelectVariantDefinition
              selectId={variantSelectId}
              variantDefinitions={variantDefinitionOptions}
              existingVariantIds={existingVariantIds}
              value={variantDefinition}
              onChange={(variantId) =>
                variantCreationRef.send({type: 'createVariant.selectVariant', variantId})
              }
              disabled={isVariantCreationPending}
            />
            <SelectBundle
              bundles={bundleOptions}
              targetsPublished={targetsPublished}
              draftsTaken={draftsTaken}
              value={bundle}
              onChange={handleSelectBundle}
              disabled={isVariantCreationPending}
            />
            <SelectBaseVersion
              sets={sets}
              releases={releases ?? NO_RELEASES}
              value={baseVersion}
              onChange={(baseId) =>
                variantCreationRef.send({type: 'createVariant.selectBase', baseId})
              }
              disabled={isVariantCreationPending}
            />
            <div {...stylex.props(styles.createVariantActions)}>
              <Button
                data-testid="create-variant-cancel"
                mode="bleed"
                text={t('document-group.create-variant.cancel-button.text')}
                onClick={() => variantCreationRef.send({type: 'createVariant.cancel'})}
              />
              <Button
                data-testid="create-variant-confirm"
                ref={createButtonRef}
                text={t('document-group.create-variant')}
                loading={isVariantCreationPending}
                disabled={!canCreate}
                onClick={handleCreate}
              />
            </div>
          </div>
        </CreateVariantInfoTooltipContext>
      </Card>
    </Box>
  )
}

function toVariantCreationBundle(option: CreateVariantBundleOption): VariantCreationBundle {
  return option.type === 'drafts'
    ? {type: 'drafts'}
    : {type: 'release', releaseId: option.releaseId}
}
