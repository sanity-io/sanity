import {Text} from '@astryxdesign/core/Text'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type Path, type SanityDocument} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import noop from 'lodash-es/noop.js'
import {
  type ComponentType,
  type CSSProperties,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefAttributes,
} from 'react'
import {type EditStateFor, type TargetPerspective, useWorkspace} from 'sanity'
import {CommentsEnabledContext, ReviewChangesContext} from 'sanity/_singletons'
import {useTranslation} from 'sanity/i18n'

import {BoundaryElementProvider, PortalProvider, StudioCard} from '../../../core/astryx'
import {ChangeIndicatorsTracker} from '../../../core/changeIndicators/tracker'
import {LoadingBlock} from '../../../core/components/loadingBlock/LoadingBlock'
import {PortalBoundaryProvider} from '../../../core/components/portalBoundary/PortalBoundaryProvider'
import {useMiddlewareComponents} from '../../../core/config/components/useMiddlewareComponents'
import {VirtualizerScrollInstanceProvider} from '../../../core/form/inputs/arrays/ArrayOfObjectsInput/List/VirtualizerScrollInstanceProvider'
import {createPatchChannel} from '../../../core/form/patch/PatchChannel'
import {FormBuilder} from '../../../core/form/studio/FormBuilder'
import {useDocumentForm} from '../../../core/form/useDocumentForm'
import {useEditState} from '../../../core/hooks/useEditState'
import {PerspectiveProvider} from '../../../core/perspective/PerspectiveProvider'
import {useActiveReleases} from '../../../core/releases/store/useActiveReleases'
import {
  getPublishedId,
  getVersionFromId,
  isDraftId,
  isPublishedId,
  isVersionId,
} from '../../../core/util/draftUtils'
import {structureLocaleNamespace} from '../../i18n'
import {pickDocumentLayoutComponent} from '../../panes/document/document-layout/pickDocumentLayoutComponent'
import {usePathSyncChannel} from '../hooks/usePathSyncChannel'
import {type PathSyncChannel} from '../types/pathSyncChannel'
import {findRelease} from '../utils/findRelease'
import {Scroller} from './Scroller'

const styles = stylex.create({
  layout: {
    position: 'relative',
    gridArea: 'var(--grid-area)',
  },
  container: {
    boxSizing: 'border-box',
    width: 'auto',
    maxWidth: primitives['--sanity-container-1'],
    marginInline: 'auto',
    padding: primitives['--sanity-space-4'],
  },
  // A side whose version no longer exists: its message, centred in the pane.
  missingVersion: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    padding: '2rem',
    textAlign: 'center',
  },
})

/**
 * A side of the comparison view is for reading. The form is read-only, which disables its
 * controls but still draws them; here they go, so a side shows content only. Text stays
 * selectable, references still open in a new tab, and collapsed items still open to be read.
 *
 * The controls and the marks belong to the form inputs, which StyleX cannot reach from here, so
 * this is a scoped style element, written with theme tokens.
 */
const READ_ONLY_PANE_SELECTOR = '[data-diff-view-read-only]'
const READ_ONLY_PANE_CSS = `
  /* Disabled controls: array Add item and drag handles, item and field menus, the text toolbar */
  ${READ_ONLY_PANE_SELECTOR} button[data-disabled="true"] {
    display: none;
  }
  /* Portable Text's full-screen editor is still enabled when read-only */
  ${READ_ONLY_PANE_SELECTOR} [data-testid="fullscreen-button-expand"] {
    display: none;
  }
  /* The text area sets resize on its own [data-as] attribute, so this matches it too to win */
  ${READ_ONLY_PANE_SELECTOR} textarea,
  ${READ_ONLY_PANE_SELECTOR} textarea[data-as="textarea"] {
    resize: none;
  }
  /* The field marks say which fields differ; the change bar beside a field would open a history
     this view does not have */
  ${READ_ONLY_PANE_SELECTOR} [data-testid="change-bar"] {
    display: none;
  }
  /* What differs from the Reference: added text in green and removed text in red, whoever made
     the change and whatever release it is in. User colours leave out green and red, so these
     never read as a person. */
  ${READ_ONLY_PANE_SELECTOR} ins {
    background-color: light-dark(${primitives['--sanity-palette-green-100']}, ${primitives['--sanity-palette-green-900']});
    color: light-dark(${primitives['--sanity-palette-green-700']}, ${primitives['--sanity-palette-green-200']});
  }
  ${READ_ONLY_PANE_SELECTOR} del {
    background-color: light-dark(${primitives['--sanity-palette-red-100']}, ${primitives['--sanity-palette-red-900']});
    color: light-dark(${primitives['--sanity-palette-red-700']}, ${primitives['--sanity-palette-red-200']});
  }
  /* The inputs draw removed text at half opacity, which halves its contrast, worst in dark mode.
     Here the red and the strikethrough already mark it, so it keeps full contrast. Tripled to win
     over the inputs' own two-class rule. */
  ${READ_ONLY_PANE_SELECTOR}${READ_ONLY_PANE_SELECTOR}${READ_ONLY_PANE_SELECTOR} del {
    opacity: 1;
  }
`

interface DiffViewPaneProps {
  documentType: string
  documentId: string
  role: 'previous' | 'next'
  scrollElement: HTMLElement | null
  syncChannel: PathSyncChannel
  compareDocument: {
    type: string
    id: string
  }
}

export function DiffViewPane({
  ref,
  role,
  documentType,
  documentId,
  scrollElement,
  syncChannel,
  compareDocument,
}: DiffViewPaneProps & RefAttributes<HTMLDivElement>) {
  const containerElement = useRef<HTMLDivElement | null>(null)
  const [portalElement, setPortalElement] = useState<HTMLDivElement | null>(null)
  const [boundaryElement, setBoundaryElement] = useState<HTMLDivElement | null>(null)
  // The read-only sides and their styling belong to Content Variants; without it, main's panes
  const variantsEnabled = Boolean(useWorkspace().beta?.variants?.enabled)

  const DocumentLayout = useMiddlewareComponents({
    pick: pickDocumentLayoutComponent,
    defaultComponent: useCallback(
      () => (
        <DiffViewDocument
          compareDocument={compareDocument}
          documentId={documentId}
          documentType={documentType}
          role={role}
          scrollElement={scrollElement}
          syncChannel={syncChannel}
        />
      ),
      [compareDocument, documentId, documentType, role, scrollElement, syncChannel],
    ),
  })

  return (
    <ReviewChangesContext.Provider
      value={{
        // Render the change indicators inertly, because the diff view modal does not currently
        // provide a way to display document inspectors.
        isInteractive: false,
        onOpenReviewChanges: noop,
        onSetFocus: noop,
        isReviewChangesOpen: false,
      }}
    >
      <ChangeIndicatorsTracker>
        <VirtualizerScrollInstanceProvider
          scrollElement={scrollElement}
          containerElement={containerElement}
        >
          <BoundaryElementProvider element={boundaryElement}>
            <StudioCard
              borderLeft={role === 'next'}
              data-diff-view-read-only={variantsEnabled ? '' : undefined}
              ref={setBoundaryElement}
              style={{'--grid-area': `${role}-document`} as CSSProperties}
              xstyle={styles.layout}
            >
              {variantsEnabled && <style>{READ_ONLY_PANE_CSS}</style>}
              <Scroller
                ref={ref}
                style={
                  {
                    // The scroll position is synchronised between panes. This style hides the
                    // scrollbar for all panes except the one displaying the next document.
                    '--scrollbar-width': role !== 'next' && 'none',
                  } as CSSProperties
                }
              >
                {/* The pane is the visible region for everything portaled into it: popovers that
                    escape dialogs use it as their boundary, see PortalBoundaryProvider. */}
                <PortalBoundaryProvider element={boundaryElement} portalElement={portalElement}>
                  <PortalProvider element={portalElement}>
                    <div ref={containerElement} {...stylex.props(styles.container)}>
                      {/* Each pane renders exactly the document its URL id points at — a variant
                          version id carries its opaque scope in the id itself — so the globally
                          selected perspective and variant must not leak into the pane's form.
                          Scope the perspective to the pane's own bundle, with no variant
                          selected. */}
                      <PerspectiveProvider selectedPerspectiveName={perspectiveName(documentId)}>
                        <Suspense fallback={<LoadingBlock showText />}>
                          <CommentsEnabledContext value={false}>
                            {/* oxlint-disable-next-line react/static-components -- this is intentional and how the middleware components has to work */}
                            <DocumentLayout documentId={documentId} documentType={documentType} />
                          </CommentsEnabledContext>
                        </Suspense>
                      </PerspectiveProvider>
                    </div>
                  </PortalProvider>
                </PortalBoundaryProvider>
              </Scroller>
              <div data-testid="diffView-document-panel-portal" ref={setPortalElement} />
            </StudioCard>
          </BoundaryElementProvider>
        </VirtualizerScrollInstanceProvider>
      </ChangeIndicatorsTracker>
    </ReviewChangesContext.Provider>
  )
}

const DiffViewDocument: ComponentType<DiffViewPaneProps> = ({
  role,
  documentType,
  documentId,
  syncChannel,
  compareDocument,
}) => {
  const compareValue = useCompareValue({compareDocument})
  const {data: releases} = useActiveReleases()
  const [patchChannel] = useState(() => createPatchChannel())
  const perspective = useMemo(() => findRelease(documentId, releases), [documentId, releases])
  // The comparison view's open beta behaviour (read-only sides, marks against the Reference, the
  // missing version message) belongs to Content Variants. Without it, the panes are main's.
  const variantsEnabled = Boolean(useWorkspace().beta?.variants?.enabled)

  const {
    editState,
    formState,
    onChange,
    onFocus,
    onBlur,
    onSetActiveFieldGroup,
    onSetCollapsedFieldSet,
    onSetCollapsedPath,
    collapsedFieldSets,
    ready,
    collapsedPaths,
    schemaType,
    value,
    onProgrammaticFocus,
    openPath,
    onPathOpen: onPathOpenFromForm,
  } = useDocumentForm({
    documentId: getPublishedId(documentId),
    documentType,
    selectedPerspectiveName: perspectiveName(documentId),
    releaseId: getVersionFromId(documentId),
    comparisonValue: compareValue,
    displayInlineChanges: true,
    // With Variants, compare is for reading: neither side can be edited from here
    readOnly: variantsEnabled,
    // With Variants, the Comparing with side marks the fields that differ from the Reference, in
    // place of the base variant; the Reference side marks nothing
    fieldMarkBase: variantsEnabled ? (role === 'next' ? (compareValue ?? null) : null) : undefined,
  })

  const isLoading = formState === null || !ready
  // A URL can name a version that no longer exists (discarded, or published and gone). The form
  // would show an empty new document; say so instead.
  const isMissing =
    variantsEnabled && !isLoading && pickVersion(documentId, editState) === undefined

  const pathSyncChannel = usePathSyncChannel({
    id: role,
    syncChannel,
  })

  const onPathOpen = useCallback(
    (path: Path) => {
      onPathOpenFromForm(path)
      pathSyncChannel.push({source: role, path})
    },
    [onPathOpenFromForm, pathSyncChannel, role],
  )

  useEffect(() => {
    const subscription = pathSyncChannel.path.subscribe((path) => {
      onPathOpenFromForm(path)
      onProgrammaticFocus(path)
    })
    return () => subscription.unsubscribe()
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- pre-existing violation, to be fixed in a follow-up
  }, [onPathOpenFromForm, onProgrammaticFocus, pathSyncChannel.path, role])

  if (isMissing) {
    return <MissingVersion />
  }

  return isLoading ? (
    <LoadingBlock showText />
  ) : (
    <FormBuilder
      __internal_patchChannel={patchChannel}
      id={`diffView-pane-${role}`}
      onChange={onChange}
      onPathFocus={onFocus}
      onPathOpen={onPathOpen}
      onPathBlur={onBlur}
      onFieldGroupSelect={onSetActiveFieldGroup}
      onSetFieldSetCollapsed={onSetCollapsedFieldSet}
      onSetPathCollapsed={onSetCollapsedPath}
      collapsedPaths={collapsedPaths}
      collapsedFieldSets={collapsedFieldSets}
      focusPath={formState.focusPath}
      openPath={openPath}
      changed={formState.changed}
      focused={formState.focused}
      groups={formState.groups}
      validation={formState.validation}
      members={formState.members}
      perspective={sanitizeBundleName(perspective)}
      hasUpstreamVersion={formState.hasUpstreamVersion}
      changedFromBaseVariant={formState.changedFromBaseVariant}
      baseVariantValue={formState.baseVariantValue}
      hasBaseVariant={formState.hasBaseVariant}
      fieldMarksCompareWithReference={variantsEnabled}
      presence={formState.presence}
      // The whole form is read-only, which the form's own members read from here (closing an
      // empty array item, for one, then never tries to patch it)
      readOnly={variantsEnabled || formState.readOnly}
      schemaType={schemaType}
      value={value}
      compareValue={compareValue}
    />
  )
}

function perspectiveName(documentId: string): string | undefined {
  if (isVersionId(documentId)) {
    return getVersionFromId(documentId)
  }

  if (isPublishedId(documentId)) {
    return 'published'
  }

  return undefined
}

type UseCompareValueOptions = Pick<DiffViewPaneProps, 'compareDocument'>

/**
 * Fetch the contents of `compareDocument` for comparison with another version of the document.
 */
function useCompareValue({compareDocument}: UseCompareValueOptions): SanityDocument | undefined {
  // No `getTargetScopeId(useTargetDocumentState())` here: the version is derived from the specific
  // compare-document id being diffed, not from the selected perspective.
  const compareDocumentEditState = useEditState(
    getPublishedId(compareDocument.id),
    compareDocument.type,
    'low',
    getVersionFromId(compareDocument.id),
  )

  return useMemo(
    () => pickVersion(compareDocument.id, compareDocumentEditState),
    [compareDocument.id, compareDocumentEditState],
  )
}

/** The document an id names, out of the version, draft and published of its edit state. */
function pickVersion(
  id: string,
  editState: Pick<EditStateFor, 'version' | 'draft' | 'published'>,
): SanityDocument | undefined {
  if (isVersionId(id)) return editState.version ?? undefined
  if (isDraftId(id)) return editState.draft ?? undefined
  if (isPublishedId(id)) return editState.published ?? undefined
  return undefined
}

function MissingVersion() {
  const {t} = useTranslation(structureLocaleNamespace)
  return (
    <div {...stylex.props(styles.missingVersion)}>
      <Text color="secondary" data-testid="diff-view-missing-version" type="supporting">
        {t('compare-versions.missing-version')}
      </Text>
    </div>
  )
}

// TODO: Refactor `findRelease` to return a type compatible with `TargetPerspective` (`"draft"` must be `"drafts"`), so that `sanitizeBundleName` can be removed.
function sanitizeBundleName(bundle: ReturnType<typeof findRelease>): TargetPerspective | undefined {
  if (bundle === 'draft') {
    return 'drafts'
  }

  return bundle
}
