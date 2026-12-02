/**
 * Modules on this branch that a studio config evaluates before sign-in and that still import
 * `…/lazy` or `…/structure` at runtime, keyed by their path from the repository root, each with
 * the reason it has not been fixed yet. `no-internal-imports-from-public-entries.test.ts` passes
 * them and fails when a listed module no longer imports either path, so this list only shrinks.
 * Fix a module by loading it lazily (`lazy()` or a dynamic `import()`), not by adding it here.
 */
export const PRE_SIGN_IN_BASELINE: Readonly<Record<string, {readonly reason: string}>> = {
  'dev/radar/tools/diagnostics/DiagnosticsTool.tsx': {
    reason:
      'The diagnostics tool, which the radar config reaches through static imports, renders the diagnostics report from …/lazy.',
  },
  'dev/test-studio/components/documentViews/VariantVersionsView.tsx': {
    reason:
      'A document view, which the test studio config reaches through static imports, reads the target document from …/lazy.',
  },
  'dev/test-studio/components/formBuilder/FormInputExample.tsx': {
    reason:
      'A custom input, which the test studio config reaches through static imports, renders FormInput from …/lazy.',
  },
  'dev/test-studio/components/panes/debug/RenderLoopRepro.tsx': {
    reason:
      'A debug pane, which the test studio config reaches through static imports, reads document values from …/lazy.',
  },
  'dev/test-studio/documentActions/actions/createAnonymousVersion.tsx': {
    reason:
      'A document action, which the test studio config reaches through static imports, reads the document pane from …/structure.',
  },
  'dev/test-studio/documentActions/actions/createCustomPublishAction.ts': {
    reason:
      'A document action, which the test studio config reaches through static imports, runs document operations from …/lazy.',
  },
  'dev/test-studio/inspectors/custom/inspector.tsx': {
    reason:
      'A document inspector, which the test studio config reaches through static imports, renders its header from …/structure.',
  },
  'dev/test-studio/plugins/document-form-only/DocumentFormOnlyTool.tsx': {
    reason:
      'A tool, which the test studio config reaches through static imports, renders the document pane from …/structure.',
  },
  'dev/test-studio/plugins/form-builder-repro/FormBuilderRepro.tsx': {
    reason:
      'A tool, which the test studio config reaches through static imports, builds a document form from …/lazy.',
  },
  'dev/test-studio/plugins/language-filter/_helpers.ts': {
    reason:
      'A plugin helper, which the test studio config reaches through static imports, uses a form utility from …/lazy.',
  },
  'dev/test-studio/plugins/presence-debug/PresenceDebugDialog.tsx': {
    reason:
      'A plugin dialog, which the test studio config reaches through static imports, formats paths with …/lazy.',
  },
  'dev/test-studio/schema/debug/components/CreateDraft.tsx': {
    reason:
      'A custom input, which the test studio config reaches through static imports, uses variant operations from …/lazy and the document pane from …/structure.',
  },
  'dev/test-studio/schema/debug/components/CustomInputWithDefaultPresence.tsx': {
    reason:
      'A custom input, which the test studio config reaches through static imports, renders field presence from …/lazy.',
  },
  'dev/test-studio/schema/debug/components/CustomInputWithDialogOverlay.tsx': {
    reason:
      'A custom input, which the test studio config reaches through static imports, renders field presence from …/lazy.',
  },
  'dev/test-studio/schema/debug/components/DebugStega.tsx': {
    reason:
      'A custom input, which the test studio config reaches through static imports, reads the document pane from …/structure.',
  },
  'dev/test-studio/schema/debug/components/SideBySideObjectInput.tsx': {
    reason:
      'A custom input, which the test studio config reaches through static imports, renders object members from …/lazy.',
  },
  'dev/test-studio/schema/debug/formInputDebug.tsx': {
    reason:
      'A debug schema type, which the test studio config reaches through static imports, renders FormInput from …/lazy.',
  },
  'dev/test-studio/schema/debug/issue13494I18nTitleKeyStylesLists.ts': {
    reason:
      'A debug schema type, which the test studio config reaches through static imports, builds on the default block styles and lists from …/lazy.',
  },
  'dev/test-studio/schema/docs/v3/example1/CodeInput.tsx': {
    reason:
      'A custom input, which the test studio config reaches through static imports, renders members from …/lazy.',
  },
  'dev/test-studio/schema/standard/portableText/customPlugins.tsx': {
    reason:
      'Portable Text plugins, which the test studio config reaches through static imports, read the z-index from …/lazy.',
  },
  'dev/test-studio/schema/standard/portableText/customWithDefaults.ts': {
    reason:
      'A Portable Text schema type, which the test studio config reaches through static imports, builds on the default decorators and annotations from …/lazy.',
  },
  'examples/studios/ecommerce-studio/plugins/barcode-input/BarcodeInput.tsx': {
    reason:
      'A custom input, which the example studio config reaches through static imports, renders members from …/lazy.',
  },
  'perf/bench/studio/components/customizations.tsx': {
    reason:
      'The studio customizations, which the bench studio config reaches through static imports, read document state hooks from …/lazy.',
  },
}
