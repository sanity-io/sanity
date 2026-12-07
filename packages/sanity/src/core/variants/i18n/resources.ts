/**
 * Defined locale strings for variants, in US English.
 *
 * @internal
 */
const variantsLocaleStrings = {
  /** Tooltip for the variants tool link in the navbar. */
  'navbar.tooltip': 'View variants',
  /** Label for the variants navigation row. */
  'navbar.view-as': 'View as',
  /** Label for the version selector in the variants navigation row. */
  'navbar.version': 'Version',
  /** Label for the variant selector in the variants navigation row. */
  'navbar.variant': 'Variant',
  /** Tooltip for clearing the selected variant. */
  'navbar.variant.clear': 'Clear variant selection',
  /** Tooltip for the button that clears the selected version */
  'navbar.version.clear': 'Clear version selection',
  /** The open beta banner in the Variants overview. Followed by the feedback link. */
  'overview.beta-banner.text': 'Content Variants is in open beta.',
  /** The link in the open beta banner that opens the feedback dialog */
  'overview.beta-banner.feedback-link': 'Share feedback with Sanity',
  /** The label and tooltip for the button that dismisses the open beta banner */
  'overview.beta-banner.dismiss': 'Dismiss',
  /** Label for the Variants overview primary create action (mirrors "New release"). */
  'overview.action.new-variant': 'New variant definition',
  /** Label for the Variants overview row edit action. */
  'overview.action.edit-variant': 'Edit variant definition',
  /** Label for the duplicate action in the Variants overview row menu and the Variant detail menu. */
  'overview.action.duplicate-variant': 'Duplicate variant definition',
  /** Label for the Variants overview delete action. */
  'overview.action.delete-variant': 'Delete variant definition',
  /** Tooltip when delete is disabled because the variant contains one document. */
  'overview.action.delete-variant.disabled-hint_one':
    "This variant definition contains {{count}} document in it, it can't be removed until the documents have been removed.",
  /** Tooltip when delete is disabled because the variant contains multiple documents. */
  'overview.action.delete-variant.disabled-hint_other':
    "This variant definition contains {{count}} documents in it, it can't be removed until the documents have been removed.",
  /** Error toast title when variant deletion fails. */
  'overview.action.delete-variant.error.title': 'Unable to delete variant definition',
  /** Tooltip (and error toast description) when the user lacks permission to delete a variant. */
  'overview.action.delete-variant.permission-error':
    'You do not have permission to delete this variant definition',
  /** Link label for Variants overview documentation (empty state). */
  'overview.action.documentation': 'Documentation',
  /** Accessible name of the documentation link, which opens in a new tab. */
  'overview.action.documentation.aria-label': 'Documentation (opens in a new tab)',
  /** Description for the Variants overview empty state. */
  'overview.empty-state.description':
    'Variant definitions describe how content is personalized for audiences, locales, segments, and more.',
  /** Description for the Variants overview. */
  'overview.description':
    'Manage variant definitions that control how content is personalized for different audiences, locales, and segments.',
  /** Error message for the Variants overview. */
  'overview.error': 'Unable to load variant definitions',
  /**
   * Placeholder for the Variants overview search field.
   * @deprecated no longer in use: the overview reads `variants.definitions.search.placeholder` from the studio namespace, shared with the variant creation form's picker
   */
  'overview.search.placeholder': 'Search variant definitions…',
  /** Clears every active condition filter across all dimensions. */
  'overview.filter.clear-all': 'Clear filters',
  /** Accessible label / tooltip for removing a single active filter value chip. */
  'overview.filter.remove-value': 'Remove filter',
  /** Accessible name of a filter chip's remove button; `title` is "Dimension: value". */
  'overview.filter.remove-value.aria-label': 'Remove filter {{title}}',
  /** The button that opens the add-filter menu. */
  'overview.filter.add': 'Add filter',
  /** Placeholder for the searchable dimension list in the add-filter menu. */
  'overview.filter.find-dimension': 'Search dimensions…',
  /** Shown in the add-filter menu when a search matches no dimension. */
  'overview.filter.no-dimensions': 'No dimensions',
  /** Hint in the add-filter menu's value pane before a dimension is chosen. */
  'overview.filter.pick-dimension-hint': 'Select a dimension to see its values',
  /** Shown in the table when active condition filters hide every variant definition. */
  'overview.filter.no-matching-definitions': 'No variant definitions match the active filters',
  /** Column header for the variant title column in the overview table. */
  'overview.table.variant': 'Variant definition',
  /** Column header for the variant type column in the overview table. */
  'overview.table.type': 'Type',
  /** Column header for the documents count column in the overview table. */
  'overview.table.documents': 'Documents',
  /** Fallback text when a variant has no conditions. */
  'overview.table.no-conditions': 'No conditions',
  /** Title for the Variants overview. */
  'overview.title': 'Variant definitions',
  /** Overview action, in place of the create action, that migrates every legacy variant definition. */
  'overview.migration.action': 'Migrate documents',
  /** Tooltip on the overview migrate action when one variant definition needs to be migrated. */
  'overview.migration.tooltip_one':
    '{{count}} variant definition still stores its conditions in an outdated format.',
  /** Tooltip on the overview migrate action when several variant definitions need to be migrated. */
  'overview.migration.tooltip_other':
    '{{count}} variant definitions still store their conditions in an outdated format.',
  /** Detail page banner when the variant definition still uses the legacy conditions format. */
  'detail.migration.description':
    'This variant definition uses an outdated conditions format and needs to be migrated.',
  /** Detail page banner action that migrates this variant definition. */
  'detail.migration.action': 'Migrate',
  /** Tooltip on the migrate actions when the user lacks permission to edit variant definitions. */
  'migration.permission-error': 'You do not have permission to migrate variant definitions',
  /** Success toast after migrating one variant definition. */
  'migration.success_one': 'Migrated {{count}} variant definition',
  /** Success toast after migrating several variant definitions. */
  'migration.success_other': 'Migrated {{count}} variant definitions',
  /** Error toast title when migrating variant definitions fails. */
  'migration.error.title': 'Unable to migrate variant definitions',
  /** Title of the migration confirmation dialog when one variant definition will be migrated. */
  'migration.dialog.title_one': 'Migrate variant definition',
  /** Title of the migration confirmation dialog when several variant definitions will be migrated. */
  'migration.dialog.title_other': 'Migrate {{count}} variant definitions',
  /** Explains what the migration changes, in the migration confirmation dialog. */
  'migration.dialog.description':
    "The shape of variant conditions has changed: conditions are now stored as a list instead of an object. This doesn't affect the documents that are part of the variants, or how you query your variants.",
  /** Link to the documentation in the migration confirmation dialog. */
  'migration.dialog.read-more': 'Read more',
  /** Accessible name of the documentation link in the migration dialog, which opens in a new tab. */
  'migration.dialog.read-more.aria-label': 'Read more (opens in a new tab)',
  /** Label above the list of variant definitions the migration confirmation dialog will migrate. */
  'migration.dialog.preview-label_one': 'This variant definition will be migrated:',
  /** Label above the list of variant definitions the migration confirmation dialog will migrate. */
  'migration.dialog.preview-label_other': 'These variant definitions will be migrated:',
  /** Confirm action of the migration confirmation dialog. */
  'migration.dialog.action.confirm': 'Migrate',
  /** Tooltip on the overview row icon of a variant definition that needs to be migrated. */
  'overview.table.needs-migration':
    'This variant definition uses an outdated conditions format and needs to be migrated',
  /** Overview tab listing the variant definitions. */
  'overview.view.definitions': 'Definitions',
  /** Overview tab listing every stored version across documents. */
  'overview.view.versions': 'Versions',
  /** Version table column: the variant definition a version belongs to. */
  'versions.table.definition': 'Definition',
  /** Version table column: the version (published, draft or release). */
  'versions.table.version': 'Version',
  /** Label for versions that belong to no variant definition. */
  'versions.definition.default': 'Default',
  /** Version state: published. */
  'versions.state.published': 'Published',
  /** Version state: draft. */
  'versions.state.draft': 'Draft',
  /** Version state: in a release (shown when the release title is unknown). */
  'versions.state.release': 'In a release',
  /** Type filter option that shows every document type. */
  'versions.filter.type.all': 'All types',
  /** Definition filter option that shows every definition, including Default. */
  'versions.filter.definition.all': 'All definitions',
  /** Release filter option that shows every release. */
  'versions.filter.release.all': 'All releases',
  /** State filter option that shows every state. */
  'versions.filter.state.all': 'All states',
  /** Sort option: most recently edited first. */
  'versions.sort.last-edited': 'Last edited',
  /** Sort option: Published, Drafts, then releases. */
  'versions.sort.version-order': 'Version order',
  /** Hint shown with the Last edited sort: documents keep a fixed order, versions are sorted within each one. */
  'versions.sort.last-edited.hint':
    'Documents are listed in a fixed order. Versions in each document are sorted by last edit.',
  /** Search placeholder in the versions table. */
  'versions.search.placeholder': 'Search versions',
  /** Empty state of the versions table. */
  'versions.no-versions': 'No versions match these filters',
  /** Shown when the versions could not be loaded. */
  'versions.error': 'Unable to load versions',
  /** Primary action label on the Variant detail action rail. */
  'detail.action.edit-definition': 'Edit definition',
  /** Accessible label / tooltip for the Variant detail overflow menu button. */
  'detail.menu.label': 'Actions',
  /** Back action on the Variant detail page (the arrow already conveys "back to"). */
  'detail.back': 'All variant definitions',
  /** @deprecated no longer in use. Title of the "variant definition" properties panel (its targeting conditions). */
  'detail.metadata.definition': 'Variant definition',
  /** @deprecated no longer in use. Title of the "details" properties panel (document counts + when the variant was created). */
  'detail.metadata.details': 'Details',
  /** @deprecated no longer in use. Label for the total document count row in the details properties panel. */
  'detail.metadata.total-documents': 'Total documents',
  /** @deprecated no longer in use. Label for the count of documents with unpublished (draft) changes. */
  'detail.metadata.unpublished-changes': 'Unpublished changes',
  /** @deprecated no longer in use. Label for the variant definition's type on the detail page. */
  'detail.metadata.type': 'Variant type',
  /** @deprecated no longer in use. Label for the variant definition's resolution priority on the detail page. */
  'detail.metadata.priority': 'Priority',
  /** Heading of the documents table on the Variant detail page, followed by their count. */
  'detail.documents.title': 'Documents with this variant',
  /** Title of the empty state on a variant definition's page that has no documents yet. */
  'detail.documents.empty.title': 'No documents use this variant definition yet',
  /** How a variant definition gets documents, under the empty state's title. `tool` is the Structure tool's title. */
  'detail.documents.empty.description':
    'Open a document in {{tool}} with <Variant>{{variantTitle}}</Variant> selected, then press <Action>Create variant</Action> on the banner above its form.',
  /** How a variant definition gets documents, under the empty state's title, in a studio without a Structure tool. */
  'detail.documents.empty.description-without-tool':
    'Open a document with <Variant>{{variantTitle}}</Variant> selected, then press <Action>Create variant</Action> on the banner above its form.',
  /** The empty state's button, which opens the Structure tool with this variant selected. `tool` is the tool's title. */
  'detail.documents.empty.action': 'Open {{tool}}',
  /** Heading of the block on the Variant detail page that lists the definition's targeting conditions. */
  'detail.targeting.title': 'Targeting',
  /** One targeting condition as a sentence, for example "Audience is members". */
  'detail.targeting.condition': '<Dimension>{{dimension}}</Dimension> is <Value>{{value}}</Value>',
  /** Joins two targeting conditions: a document must match every condition. */
  'detail.targeting.and': 'and',
  /** The definition's resolution priority, under its targeting conditions. */
  'detail.targeting.priority':
    'Priority {{priority}}. When variants match equally, the higher priority wins.',
  /** The definition's variant type, under its priority, when the workspace has several types. */
  'detail.targeting.type': 'Variant type: {{type}}',
  /** Label before when the variant definition was created, for example "Created 6 days ago". */
  'detail.footer.created': 'Created',
  /** Loading message on the Variant detail page. */
  'detail.loading': 'Loading variant definition',
  /** Fallback text when a variant has no description. */
  'detail.no-description': 'No description yet.',
  /** Empty state for variant document table. */
  'detail.documents.no-documents': 'No documents in this variant definition',
  /** "Last edited" (relative time) column header for variant document table. */
  'detail.documents.table.last-edited': 'Last edited',
  /** "Edited by" (last editor) column header for variant document table. */
  'detail.documents.table.edited-by': 'Edited by',
  /** Document (title/preview) column header for variant document table. */
  'detail.documents.table.document': 'Document',
  /** Search placeholder for the variant document table search input in the command lane. */
  'detail.documents.table.search-placeholder': 'Search documents',
  /** Type column header for variant document table. */
  'detail.documents.table.type': 'Type',
  /** "Appears in" column header for variant document table (which bundles each doc is in). */
  'detail.documents.table.appears-in': 'Appears in',
  /** Header of the popover listing the bundles a document appears in beyond the first chip. */
  'detail.documents.appears-in.also-in': 'Also in',
  /** The "show all documents" segment of the release lane. */
  'detail.release-lane.all': 'All',
  /** A single release lane filter tab: a bundle label followed by its document count. */
  'detail.release-lane.count': '{{label}} ({{count}})',
  /** Validation error tooltip for a single error in the variant document table. */
  'detail.documents.table.validation.error_one': '{{count}} validation error',
  /** Validation error tooltip for multiple errors in the variant document table. */
  'detail.documents.table.validation.error_other': '{{count}} validation errors',
  /** Validation status tooltip when a document has no validation errors (the "ready" state). */
  'detail.documents.table.validation.valid': 'No validation errors',
  /** Validation status tooltip while validation is still in progress. */
  'detail.documents.table.validation.validating': 'Validating',
  /** Error message when variant documents fail to load. */
  'detail.documents.error': 'Unable to load documents for this variant definition',
  /** Tab for the documents that have a version for the variant definition, with their count. */
  'detail.half.present': 'Has a version ({{total}})',
  /** Tab for the documents of the chosen type that have no version for the variant definition yet, with their count. */
  'detail.half.missing': 'Missing ({{total}})',
  /** Type picker option: compare against the document types that already have a version for the variant definition. */
  'detail.missing.type-picker.default': 'Types with a version',
  /** Row action that creates the missing version of a document for the variant definition, naming where it goes: a release title, Drafts or Published. */
  'detail.missing.create-in': 'Create in {{destination}}',
  /** Destination of a new version: Drafts. */
  'detail.missing.destination.drafts': 'Drafts',
  /** Destination of a new version for live-edit types: Published. */
  'detail.missing.destination.published': 'Published',
  /** Tooltip when the selected release is scheduled, so the version goes elsewhere. */
  'detail.missing.fallback.scheduled':
    '{{release}} is scheduled, so this creates in {{destination}}',
  /** Tooltip when the selected release can no longer change (archived or published), so the version goes elsewhere. */
  'detail.missing.fallback.locked':
    '{{release}} can no longer change, so this creates in {{destination}}',
  /** Fallback name for a release without a title. */
  'detail.missing.untitled-release': 'Untitled release',
  /** Error toast title when creating a missing version fails. */
  'detail.missing.create.error': 'Unable to create version',
  /** Shown in the Missing tab when every document of the chosen type has a version. */
  'detail.missing.no-documents': 'Every document of this type has a version',
  /** Shown in the Missing tab when no type is chosen and no document has a version yet. */
  'detail.missing.no-types': 'Pick a document type to see which documents are missing a version',
  /** Shown in the Missing tab when the documents could not be loaded. */
  'detail.missing.error': 'Unable to load the documents missing a version',
  /** Description for the missing Variant detail page. */
  'detail.not-found.description': 'The requested variant definition could not be found.',
  /** Title for the missing Variant detail page. */
  'detail.not-found.title': 'Variant definition not found',
  /** Title for the create variant dialog. */
  'dialog.create.title': 'Create variant definition',
  /** Confirm action for the create variant dialog. */
  'dialog.create.action.confirm': 'Create variant definition',
  /** Add condition action for the create variant dialog. */
  'dialog.create.action.add-condition': 'Add condition',
  /** Tooltip when add condition is disabled because the current row is incomplete. */
  'dialog.create.action.add-condition.disabled-hint':
    'Complete the current condition key and value before adding another.',
  /** Tooltip when add condition is disabled because every mapped condition is already used. */
  'dialog.create.action.add-condition.none-remaining': 'Every available condition is already used.',
  /** Placeholder on the condition key dropdown before a configured key is picked. */
  'dialog.create.conditions.choose-key': 'Choose a condition',
  /** Placeholder on the condition value dropdown before a value is picked for the selected key. */
  'dialog.create.conditions.choose-value': 'Choose a value',
  /** Placeholder on the condition key dropdown while configured conditions are resolving. */
  'dialog.create.conditions.loading': 'Loading conditions',
  /** Error message when configured conditions fail to load. */
  'dialog.create.conditions.error': 'Unable to load conditions',
  /** Error message when the static conditions list is empty or has no valid entries. */
  'dialog.create.conditions.invalid': 'No valid conditions are configured',
  /** Retry action when configured conditions fail to load. */
  'dialog.create.conditions.retry': 'Retry',
  /** Remove condition action for the create variant dialog. */
  'dialog.create.remove-condition': 'Remove condition',
  /** Accessible name for a condition row's remove button; `position` is the 1-based row number. */
  'dialog.create.remove-condition.aria-label': 'Remove condition {{position}}',
  /** Label for the variant title field in the create variant dialog. */
  'dialog.create.variant-title.label': 'Title',
  /** Placeholder for the variant title field in the create variant dialog. */
  'dialog.create.variant-title.placeholder': 'e.g. Loyal customers',
  /** Validation message when the variant title is missing. */
  'dialog.create.variant-title.required': 'Title is required',
  /** Validation message when the variant title matches an existing variant definition. */
  'dialog.create.variant-title.duplicate':
    'A variant definition with this title already exists: <VariantLink>{{title}}</VariantLink>',
  /** Label for the description field in the create variant dialog. */
  'dialog.create.description.label': 'Description',
  /** Placeholder for the description field in the create variant dialog. */
  'dialog.create.description.placeholder': 'Describe who this variant definition targets',
  /** Label for the variant type field in the variant dialog. */
  'dialog.create.type.label': 'Type',
  /** Placeholder for the variant type picker. */
  'dialog.create.type.placeholder': 'Choose type',
  /** Label for the priority field in the variant dialog. */
  'dialog.create.priority.label': 'Priority',
  /** @deprecated no longer in use. Help text under the priority field explaining how priority affects variant matching. */
  'dialog.create.priority.tooltip':
    'When multiple variant definitions match with the same specificity, the one with the higher priority wins.',
  /** Validation message when priority is not a valid number. */
  'dialog.create.priority.invalid': 'Priority must be a number',
  /** @deprecated no longer in use. Label for the conditions section in the create variant dialog. */
  'dialog.create.conditions.title': 'Who is this content for:',
  /** Between a condition's key and its value when the targeting is edited as sentences ("Audience is members"). */
  'dialog.create.conditions.is': 'is',
  /** After the priority field when the targeting is edited as sentences: what the priority decides. */
  'dialog.create.priority.sentence': 'When variants match equally, the higher priority wins.',
  /** Validation message when the conditions match an existing variant definition. */
  'dialog.create.conditions.duplicate':
    'A variant definition with the same conditions already exists: <VariantLink>{{title}}</VariantLink>',
  /** Label for the condition key field in the create variant dialog. */
  'dialog.create.condition-key.label': 'Key',
  /** Validation message when a condition key is repeated. */
  'dialog.create.condition-key.duplicate': 'Condition keys must be unique',
  /** Validation message when a condition key uses a reserved prefix. */
  'dialog.create.condition-key.reserved': 'Condition keys cannot start with _ or $',
  /** Validation message when a condition key has an invalid format. */
  'dialog.create.condition-key.invalid':
    'Condition keys must be lowercase, start with a letter, and use letters, numbers, underscores, or hyphens',
  /** Validation message when a condition key is missing. */
  'dialog.create.condition-key.required': 'Condition key is required',
  /** Validation message when a condition value is missing. */
  'dialog.create.condition-value.required': 'Condition value is required',
  /** Validation message when a condition value has an invalid format. */
  'dialog.create.condition-value.invalid': 'Condition values cannot contain commas',
  /** Placeholder for the condition key field in the create variant dialog. */
  'dialog.create.condition-key.placeholder': 'e.g. audience',
  /** Label for the condition value field in the create variant dialog. */
  'dialog.create.condition-value.label': 'Value',
  /** Placeholder for the condition value field in the create variant dialog. */
  'dialog.create.condition-value.placeholder': 'e.g. loyal-customers',
  /** Error toast title when variant creation fails. */
  'dialog.create.error.title': 'Unable to create variant definition',
  /** Title for the edit variant dialog. */
  'dialog.edit.title': 'Edit variant definition',
  /** Confirm action for the edit variant dialog. */
  'dialog.edit.action.confirm': 'Save',
  /** Cancel action for the edit variant dialog. */
  'dialog.edit.action.cancel': 'Cancel',
  /** Error toast title when variant editing fails. */
  'dialog.edit.error.title': 'Unable to update variant definition',
  /** Title for the delete variant confirmation dialog. */
  'dialog.delete.title': 'Are you sure you want to delete this variant definition?',
  /** Description for the delete variant confirmation dialog. */
  'dialog.delete.description':
    'This will permanently delete "{{title}}". This action cannot be undone.',
  /** Confirm action for the delete variant confirmation dialog. */
  'dialog.delete.action.confirm': 'Yes, delete variant definition',
  /** Title for the duplicate variant dialog. */
  'dialog.duplicate.title': 'Duplicate variant definition',
  /** Confirm action for the duplicate variant dialog. */
  'dialog.duplicate.action.confirm': 'Duplicate',
  /** Initial title of a duplicated variant definition; `title` is the original's title. */
  'dialog.duplicate.variant-title': '{{title}} (duplicated)',
  /** Error toast title when creating the duplicated variant definition fails. */
  'dialog.duplicate.error.title': 'Unable to duplicate variant definition',
  /** Title of the dialog asking whether to also copy the original variant's documents. */
  'dialog.duplicate-documents.title': 'Duplicate also the variant documents?',
  /** Description of the duplicate documents dialog when one document version will be copied. */
  'dialog.duplicate-documents.description_one':
    '{{count}} document version from "{{title}}" will be copied into the new variant definition. Drafts and published versions are copied as drafts, and release versions are added to the same release.',
  /** Description of the duplicate documents dialog when several document versions will be copied. */
  'dialog.duplicate-documents.description_other':
    '{{count}} document versions from "{{title}}" will be copied into the new variant definition. Drafts and published versions are copied as drafts, and release versions are added to the same release.',
  /** Shown in the duplicate documents dialog when none of the original's document versions can be copied. */
  'dialog.duplicate-documents.nothing-to-copy':
    'None of the document versions in "{{title}}" can be copied.',
  /** Shown in the duplicate documents dialog while the original variant's documents are loading. */
  'dialog.duplicate-documents.loading': 'Loading documents',
  /** Heading of the list of document versions the duplicate will not copy. */
  'dialog.duplicate-documents.skipped.title': 'These document versions will not be copied:',
  /** Why a document version is not copied: its release is scheduled; `release` is the release title. */
  'dialog.duplicate-documents.skipped.scheduled-release': 'In the scheduled release "{{release}}"',
  /** Why a document version is not copied: it is set to be unpublished when its release is published. */
  'dialog.duplicate-documents.skipped.going-to-unpublish': 'Set to unpublish in "{{release}}"',
  /** Confirm action of the duplicate documents dialog: duplicate the definition and its documents. */
  'dialog.duplicate-documents.action.confirm': 'Yes, duplicate documents',
  /** Cancel action of the duplicate documents dialog: duplicate only the definition. */
  'dialog.duplicate-documents.action.definition-only': 'No, only the definition',
  /** Success toast title after a variant definition is duplicated. */
  'toast.duplicate.success': 'Variant definition duplicated',
  /** Success toast description when one document version was copied into the duplicate. */
  'toast.duplicate.documents-copied_one': '{{count}} document version was copied.',
  /** Success toast description when several document versions were copied into the duplicate. */
  'toast.duplicate.documents-copied_other': '{{count}} document versions were copied.',
  /** Success toast description when one document version was not copied into the duplicate. */
  'toast.duplicate.documents-skipped_one': '{{count}} document version was not copied.',
  /** Success toast description when several document versions were not copied into the duplicate. */
  'toast.duplicate.documents-skipped_other': '{{count}} document versions were not copied.',
  /** Error toast title when the duplicate was created but copying its documents failed. */
  'toast.duplicate.documents-error.title':
    'The variant definition was duplicated, but its documents could not be copied',
  /** Shown in place of the Variants tool content when the content variants feature check failed. */
  'unavailable.text': 'Variants are unavailable right now. Try again later.',
}

/**
 * @alpha
 */
export type VariantsLocaleResourceKeys = keyof typeof variantsLocaleStrings

export default variantsLocaleStrings
