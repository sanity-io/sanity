/* eslint sort-keys: "error" */
import {defineLocalesResources} from '../../helpers'

/**
 * The string resources for the studio core.
 *
 * @internal
 * @hidden
 */
// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
export const studioLocaleStrings = defineLocalesResources('studio', {
  /** "Configuration issue" header */
  'about-dialog.configuration-issue.header': 'Configuration issue detected',
  /** Message shown if sanity.cli.ts is missing deployment.appId */
  'about-dialog.configuration-issue.missing-appid':
    'Auto updates is enabled, but no <code>deployment.appId</code> configured in <code>sanity.cli.ts</code>. This Studio is updating against the <strong>latest</strong>-channel.',
  /** "View documentation" link for auto-updating studios */
  'about-dialog.configuration-issue.missing-appid.view-documentation': 'View documentation',
  /** "Disabled" status for auto-updates in About-dialog */
  'about-dialog.version-info.auto-updates.disabled': 'Auto Updates not enabled',
  /** "Enabled" status for auto-updates in About-dialog */
  'about-dialog.version-info.auto-updates.enabled': 'Auto Updates Enabled',
  /** @deprecated "Auto Updates" status header in About-dialog */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  'about-dialog.version-info.auto-updates.header': 'Auto Updates',
  /** "How to enable" next to Disabled state for Auto updates in version info dialog */
  'about-dialog.version-info.auto-updates.how-to-enable': 'Enable',
  /** "Manage version" link text */
  'about-dialog.version-info.auto-updates.manage-version': 'Manage version',
  /** Text displayed on the "Copy to clipboard"-button after clicked */
  'about-dialog.version-info.copy-to-clipboard-button.copied-text':
    'Copied to Clipboard. Happy pasting!',
  /** "Copy to Clipboard" button text for copying version details from About-dialog */
  'about-dialog.version-info.copy-to-clipboard-button.text': 'Copy to Clipboard',
  /** "Current version" header in version info dialog  */
  'about-dialog.version-info.current-version.header': 'Current version',
  /** Deprecation warning in About-dialog: the running (or pinned) version is deprecated */
  'about-dialog.version-info.deprecated.current':
    'v{{version}} has been deprecated and should no longer be used.',
  /** Deprecation warning in About-dialog: header */
  'about-dialog.version-info.deprecated.header': 'Deprecated version',
  /** Deprecation warning in About-dialog: what to do when the studio is auto-updating but pinned to the deprecated version */
  'about-dialog.version-info.deprecated.next-step.pinned':
    'This Studio is pinned to a deprecated version. Choose a different version in Manage.',
  /** Deprecation warning in About-dialog: what to do when the studio is not auto-updating */
  'about-dialog.version-info.deprecated.next-step.upgrade':
    'Update the sanity package to a newer version and redeploy the Studio.',
  /** Deprecation warning in About-dialog: link to the upgrade guide for studios that are not auto-updating */
  'about-dialog.version-info.deprecated.next-step.upgrade.learn-how': 'Learn how to update',
  /** Deprecation warning in About-dialog: the reason given when the version was deprecated */
  'about-dialog.version-info.deprecated.reason': 'Reason: {{reason}}',
  /** @deprecated "How to upgrade" link text */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  'about-dialog.version-info.how-to-upgrade': 'Update now',
  /** "Latest version" header in version info dialog */
  'about-dialog.version-info.latest-version.header': 'Latest version',
  /** Info text when auto updates is enabled and a new version is available */
  'about-dialog.version-info.new-auto-update-version-available': 'New version available',
  /** "New version" header in version info dialog - Note that this is not necessary a *higher* version compared to current:
   *  It's a new version configured for auto updates which in some cases could even be a version below current  */
  'about-dialog.version-info.new-version.text': 'New version',
  /** "Reload"-button when auto updates is enabled and a new version is available */
  'about-dialog.version-info.reload': 'Reload',
  /** "Reload to update"-tooltip when auto updates is enabled and a new version is available */
  'about-dialog.version-info.reload-to-update': 'Reload Studio to update',
  /** "Deprecated" tooltip in About-dialog */
  'about-dialog.version-info.tooltip.deprecated': 'Deprecated',
  /** "Development" tooltip in About-dialog */
  'about-dialog.version-info.tooltip.development': 'Development',
  /** "New version available" tooltip in About-dialog */
  'about-dialog.version-info.tooltip.new-version-available': 'New version available',
  /** "Prerelease" tooltip in About-dialog */
  'about-dialog.version-info.tooltip.prerelease': 'Prerelease',
  /** "Up to date" tooltip in About-dialog */
  'about-dialog.version-info.tooltip.up-to-date': 'Up to date',
  /** @deprecated "Up to date" status in About-dialog */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  'about-dialog.version-info.up-to-date': 'Up to date',
  /** "Upgrade"-button text */
  'about-dialog.version-info.update-button.text': 'Update',
  /** "Upgrade"-button tooltip text */
  'about-dialog.version-info.update-button.tooltip': 'Learn how to update Sanity Studio',

  /** "User agent" header in About-dialog */
  'about-dialog.version-info.user-agent.header': 'User agent',
  /** "View on GitHub" link from version info dialog */
  'about-dialog.version-info.view-on-github': 'View on GitHub',
  /** The text used in the tooltip shown in the dialog close button */
  'announcement.dialog.close': 'Close',
  /** Aria label to be used in the dialog close button */
  'announcement.dialog.close-label': 'Close dialog',
  /**Text to be used in the tooltip in the button in the studio announcement card */
  'announcement.floating-button.dismiss': 'Close',
  /**Aria label to be used in the floating button in the studio announcement card, to dismiss the card */
  'announcement.floating-button.dismiss-label': 'Dismiss announcements',
  /**Aria label to be used in the floating button in the studio announcement card */
  'announcement.floating-button.open-label': 'Open announcements',
  /** Menu item for deleting the asset */
  'asset-source.asset-list.menu.delete': 'Delete',
  /** Menu item for showing where a particular asset is used */
  'asset-source.asset-list.menu.show-usage': 'Show usage',
  /** Header in usage dialog for file assets */
  'asset-source.asset-usage-dialog.header_file': 'Documents using file',
  /** Header in usage dialog for image assets */
  'asset-source.asset-usage-dialog.header_image': 'Documents using image',
  /** Text shown in usage dialog when loading documents using the selected asset */
  'asset-source.asset-usage-dialog.loading': 'Loading…',
  /** Browse button text */
  'asset-source.browse-button.text': 'Select',
  /** Text for cancel action in delete-asset dialog */
  'asset-source.delete-dialog.action.cancel': 'Cancel',
  /** Text for "confirm delete" action in delete-asset dialog */
  'asset-source.delete-dialog.action.delete': 'Delete',
  /** Dialog header for delete-asset dialog when deleting a file */
  'asset-source.delete-dialog.header_file': 'Delete file',
  /** Dialog header for delete-asset dialog when deleting an image */
  'asset-source.delete-dialog.header_image': 'Delete image',
  /** Text shown in delete dialog when loading documents using the selected asset */
  'asset-source.delete-dialog.loading': 'Loading…',
  /** Message confirming to delete *named* file */
  'asset-source.delete-dialog.usage-list.confirm-delete-file_named':
    'You are about to delete the file <strong>{{filename}}</strong> and its metadata. Are you sure?',
  /** Message confirming to delete *unnamed* file */
  'asset-source.delete-dialog.usage-list.confirm-delete-file_unnamed':
    'You are about to delete the file and its metadata. Are you sure?',
  /** Message confirming to delete *named* image */
  'asset-source.delete-dialog.usage-list.confirm-delete-image_named':
    'You are about to delete the image <strong>{{filename}}</strong> and its metadata. Are you sure?',
  /** Message confirming to delete *unnamed* image */
  'asset-source.delete-dialog.usage-list.confirm-delete-image_unnamed':
    'You are about to delete the image and its metadata. Are you sure?',
  /** Alt text showing on image preview in delete asset dialog  */
  'asset-source.delete-dialog.usage-list.image-preview-alt': 'Preview of image',
  /** Warning message showing when *named* file can't be deleted because it is in use */
  'asset-source.delete-dialog.usage-list.warning-file-is-in-use_named':
    "{{filename}} cannot be deleted because it's being used. In order to delete this file, you first need to remove all uses of it.",
  /** Warning message showing when *unnamed* file can't be deleted because it is in use */
  'asset-source.delete-dialog.usage-list.warning-file-is-in-use_unnamed':
    "This file cannot be deleted because it's being used. In order to delete it, you first need to remove all uses of it.",
  /** Warning message showing when *named* image can't be deleted because it is in use */
  'asset-source.delete-dialog.usage-list.warning-image-is-in-use_named':
    "{{filename}} cannot be deleted because it's being used. In order to delete this image, you first need to remove all uses of it.",
  /** Warning message showing when *unnamed* image can't be deleted because it is in use */
  'asset-source.delete-dialog.usage-list.warning-image-is-in-use_unnamed':
    "This image cannot be deleted because it's being used. In order to delete it, you first need to remove all uses of it.",
  /** Text shown when the list of assets only include a specific set of types */
  'asset-source.dialog.accept-message':
    'Only showing assets of accepted types: <strong>{{acceptTypes}}</strong>',
  /** Select asset dialog cancel-button */
  'asset-source.dialog.button.cancel': 'Cancel',
  /** Select asset dialog select-button */
  'asset-source.dialog.button.select': 'Select',
  /** Fallback title of the select asset dialog for files, when the input provides none */
  'asset-source.dialog.default-title_file': 'Select file',
  /** Fallback title of the select asset dialog for images, when the input provides none */
  'asset-source.dialog.default-title_image': 'Select image',
  /** Fallback title of the select asset dialog for videos, when the input provides none */
  'asset-source.dialog.default-title_video': 'Select video',
  /** Keys shared between both image asset source and file asset source */
  /** Insert asset error */
  'asset-source.dialog.insert-asset-error':
    'Error inserting asset. See the console for more information.',
  /** Toast title shown when the list of assets failed to load */
  'asset-source.dialog.load-error': 'Failed to load assets',
  /** Select asset dialog load more items */
  'asset-source.dialog.load-more': 'Load more',
  /** Text shown when selecting a file but there's no files to select from
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  'asset-source.dialog.no-assets_file': 'No files',
  /** Text shown when selecting an image but there's no images to select from
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  'asset-source.dialog.no-assets_image': 'No images',
  'asset-source.file.asset-list.action.delete.disabled-cannot-delete-current-file':
    'Cannot delete currently selected file',
  'asset-source.file.asset-list.action.delete.text': 'Delete',
  'asset-source.file.asset-list.action.delete.title': 'Delete file',
  'asset-source.file.asset-list.action.select-file.title': 'Select the file {{filename}}',
  'asset-source.file.asset-list.action.show-usage.title': 'Show usage',
  'asset-source.file.asset-list.delete-failed': 'File could not be deleted',
  'asset-source.file.asset-list.delete-successful': 'File was deleted',
  'asset-source.file.asset-list.header.date-added': 'Date added',
  /** File asset source */
  'asset-source.file.asset-list.header.filename': 'Filename',
  'asset-source.file.asset-list.header.size': 'Size',
  'asset-source.file.asset-list.header.type': 'Type',
  /** Text displayed on button or menu invoking the file asset source */
  'asset-source.file.title': 'Uploaded files',
  'asset-source.image.asset-list.delete-failed': 'Image could not be deleted',
  /** Image asset source */
  'asset-source.image.asset-list.delete-successful': 'Image was deleted',
  /** Text displayed on button or menu invoking the image asset source */
  'asset-source.image.title': 'Uploaded images',
  /** Built in asset source usage texts */
  'asset-source.usage-list.documents-using-file_named_one':
    'One document is using file <code>{{filename}}</code>',
  'asset-source.usage-list.documents-using-file_named_other':
    '{{count}} documents are using file <code>{{filename}}</code>',
  /** Text shown in usage dialog for a file asset when there are zero, one or more documents using the *named* file **/
  'asset-source.usage-list.documents-using-file_named_zero':
    'No documents are using file <code>{{filename}}</code>',
  'asset-source.usage-list.documents-using-file_unnamed_one': 'One document is using this file',
  'asset-source.usage-list.documents-using-file_unnamed_other':
    '{{count}} documents are using this file',
  /** Text shown in usage dialog for a file asset when there are zero, one or more documents using the *unnamed* file **/
  'asset-source.usage-list.documents-using-file_unnamed_zero': 'No documents are using this file',
  'asset-source.usage-list.documents-using-image_named_one':
    'One document is using image <code>{{filename}}</code>',
  'asset-source.usage-list.documents-using-image_named_other':
    '{{count}} documents are using image <code>{{filename}}</code>',
  /** Text shown in usage dialog for an image asset when there are zero, one or more documents using the *named* image **/
  'asset-source.usage-list.documents-using-image_named_zero':
    'No documents are using image <code>{{filename}}</code>',
  'asset-source.usage-list.documents-using-image_unnamed_one': 'One document is using this image',
  'asset-source.usage-list.documents-using-image_unnamed_other':
    '{{count}} documents are using this image',
  /** Text shown in usage dialog for an image asset when there are zero, one or more documents using the *unnamed* image **/
  'asset-source.usage-list.documents-using-image_unnamed_zero': 'No documents are using this image',

  /** Common (all) Asset Source texts. Note that all translation keys starting with 'asset-source.' is for the built in asset source. */
  'asset-sources.common.uploader.upload-failed.description':
    'See the console for more information.',
  'asset-sources.common.uploader.upload-failed.title': 'Upload failed',

  /** Warning shown when an uploaded file already exists in the selected asset source */
  'asset-sources.common.warning.file-already-exist.description':
    'Using the existing file found in this source.',
  'asset-sources.common.warning.file-already-exist.title': "File: '{{filename}}' already exists",

  /** Menu Items for Dataset Asset Source (will be replaced with workspace name by default) */
  'asset-sources.dataset.file.title': 'Workspace files',
  'asset-sources.dataset.image.title': 'Workspace images',

  /** Accessible label for the button that closes a federated (workbench-brokered) asset source dialog */
  'asset-sources.federated.dialog.close-label': 'Close dialog',
  /** Error message shown when a federated (workbench-brokered) asset source view fails to load */
  'asset-sources.federated.error.unavailable':
    'This asset source failed to load. Close the dialog and try again.',

  /** Error messages for the Media Library Asset Source  */
  'asset-sources.media-library.error.library-could-not-be-resolved':
    'Something went wrong trying to resolve the Media Library for this project.',

  /** Error message shown when no media library has been provisioned for the current organization */
  'asset-sources.media-library.error.no-media-library-provisioned':
    'No media library has been provisioned for this organization.',

  /** Menu Items for Media Library Asset Source */
  'asset-sources.media-library.file.title': 'Media Library',
  'asset-sources.media-library.image.title': 'Media Library',

  /** Done button text */
  'asset-sources.media-library.open-in-source-dialog.button.done': 'Done',

  /** Select new asset button text with target title */
  'asset-sources.media-library.open-in-source-dialog.button.select-new-asset':
    'Select new asset for “{{targetTitle}}”',
  'asset-sources.media-library.open-in-source-dialog.button.select-new-asset-fallback':
    'Select new asset',

  /** Title for the open in source dialog */
  'asset-sources.media-library.open-in-source-dialog.title': 'Edit asset',

  /** Fallback title of the Media Library select dialog for files, when the input provides none */
  'asset-sources.media-library.select-dialog.title_file': 'Selecting file for {{targetTitle}}',
  /** Fallback title of the Media Library select dialog for images, when the input provides none */
  'asset-sources.media-library.select-dialog.title_image': 'Selecting image for {{targetTitle}}',
  /** Fallback title of the Media Library select dialog for videos, when the input provides none */
  'asset-sources.media-library.select-dialog.title_video': 'Selecting video for {{targetTitle}}',
  /** Title for the upload dialog (component mode) */
  'asset-sources.media-library.upload-dialog.title': 'Upload to Media Library',

  /** Banner shown on a document when the selected release has been archived */
  'banners.archived-release-banner.text':
    "The '<strong>{{title}}</strong>' release has been archived.",
  /** Label when a release has been deleted by a different user */
  'banners.deleted-bundle-banner.text':
    "The '<strong>{{title}}</strong>' release has been deleted.",

  /** Action message for navigating to next month */
  'calendar.action.go-to-next-month': 'Go to next month',
  /** Action message for navigating to next year */
  'calendar.action.go-to-next-year': 'Go to next year',
  /** Action message for navigating to previous month */
  'calendar.action.go-to-previous-month': 'Go to previous month',
  /** Action message for navigating to previous year */
  'calendar.action.go-to-previous-year': 'Go to previous year',
  /* Label for navigating the calendar to "today", without _selecting_ today. Short form, eg `Today`, not `Go to today` */
  'calendar.action.go-to-today': 'Today',
  /* Accessibility label for navigating the calendar to "today", without _selecting_ today */
  'calendar.action.go-to-today-aria-label': 'Go to today',
  /* Label for navigating the calendar to "tomorrow", without _selecting_ tomorrow. Short form, eg `Tomorrow`, not `Go to tomorrow` */
  'calendar.action.go-to-tomorrow': 'Tomorrow',
  /* Label for navigating the calendar to "yesterday", without _selecting_ yesterday. Short form, eg `Yesterday`, not `Go to yesterday` */
  'calendar.action.go-to-yesterday': 'Yesterday',
  /** Label for switch that controls whether or not to include time in given timestamp */
  'calendar.action.include-time-label': 'Include time',
  /** Action message for selecting the time */
  'calendar.action.select-time': 'Select time',
  /** Action message for setting to the current time */
  'calendar.action.set-to-current-time': 'Set to current time',
  /** Label for selecting an hour preset. Receives a `time` param as a string on hh:mm format and a `date` param as a Date instance denoting the preset date */
  'calendar.action.set-to-time-preset': '{{time}} on {{date, datetime}}',
  /** Aria label for button to open date picker */
  'calendar.button.aria-label': 'Open calendar',
  /** Tooltip content for button to open datetime input */
  'calendar.button.tooltip-text': 'Select date',
  /** Error message displayed in calendar when entered date is not the correct format */
  'calendar.error.must-be-in-format': 'Must be in the format: {{exampleDate}}',
  /** Month name for April */
  'calendar.month-names.april': 'April',
  /** Month name for August */
  'calendar.month-names.august': 'August',
  /** Month name for December */
  'calendar.month-names.december': 'December',
  /** Month name for February */
  'calendar.month-names.february': 'February',
  /** Month name for January */
  'calendar.month-names.january': 'January',
  /** Month name for July */
  'calendar.month-names.july': 'July',
  /** Month name for June */
  'calendar.month-names.june': 'June',
  /** Month name for March */
  'calendar.month-names.march': 'March',
  /** Month name for May */
  'calendar.month-names.may': 'May',
  /** Month name for November */
  'calendar.month-names.november': 'November',
  /** Month name for October */
  'calendar.month-names.october': 'October',
  /** Month name for September */
  'calendar.month-names.september': 'September',
  /** Short weekday name for Friday */
  'calendar.weekday-names.short.friday': 'Fri',
  /** Short weekday name for Monday */
  'calendar.weekday-names.short.monday': 'Mon',
  /** Short weekday name for Saturdayday */
  'calendar.weekday-names.short.saturday': 'Sat',
  /** Short weekday name for Sunday */
  'calendar.weekday-names.short.sunday': 'Sun',
  /** Short weekday name for Thursday */
  'calendar.weekday-names.short.thursday': 'Thu',
  /** Short weekday name for Tuesday */
  'calendar.weekday-names.short.tuesday': 'Tue',
  /** Short weekday name for Wednesday */
  'calendar.weekday-names.short.wednesday': 'Wed',

  /** The name of Content Agent, the product. */
  'content-agent': 'Content Agent',

  /** Label for the close button label in Review Changes pane */
  'changes.action.close-label': 'Close history',
  /** Cancel label for revert button prompt action */
  'changes.action.revert-all-cancel': 'Cancel',
  /** Revert all confirm label for revert button action - used on prompt button + review changes pane */
  'changes.action.revert-all-confirm': 'Revert all',
  /** Prompt for reverting all changes in document in Review Changes pane. Includes a count of changes. */
  'changes.action.revert-all-description': 'Are you sure you want to revert all {{count}} changes?',
  /** Prompt for confirming revert change (singular) label for field change action */
  'changes.action.revert-changes-confirm-change_one': 'Revert change',
  /** Revert for confirming revert (plural) label for field change action */
  'changes.action.revert-changes-confirm-change_other': 'Revert changes',
  /** Prompt for reverting changes for a field change */
  'changes.action.revert-changes-description': 'Are you sure you want to revert the changes?',
  /** Prompt for reverting changes for a group change, eg multiple changes */
  'changes.action.revert-changes-description_one': 'Are you sure you want to revert the change?',
  /** Label for when the action of the change was to set something that was previously empty, eg a field was given a value, an array item was added, an asset was selected or similar */
  'changes.added-label': 'Added',
  /** Array diff: An item was added in a given position (`{{position}}`) */
  'changes.array.item-added-in-position': 'Added in position {{position}}',
  'changes.array.item-moved_down_one': 'Moved {{count}} position down',
  'changes.array.item-moved_down_other': 'Moved {{count}} positions down',
  /**
   * Array diff: An item was moved within the array.
   * Receives `{{count}}` representing number of positions it moved.
   * Context is the direction of the move, either `up` or `down`.
   */
  'changes.array.item-moved_up_one': 'Moved {{count}} position up',
  'changes.array.item-moved_up_other': 'Moved {{count}} positions up',
  /** Array diff: An item was removed from a given position (`{{position}}`) */
  'changes.array.item-removed-from-position': 'Removed from position {{position}}',
  /** Accessibility label for the "change bar" shown when there are edits on a field-level */
  'changes.change-bar.aria-label': 'Review changes',
  /** Label for when the action of the change was _not_ an add/remove, eg a text field changed value, an image was changed from one asset to another or similar */
  'changes.changed-label': 'Changed',
  /** Label and text for tooltip that indicates the authors of the changes */
  'changes.changes-by-author': 'Changes by',
  /** Additional text shown in development mode when a diff component crashes during rendering */
  'changes.error-boundary.developer-info': 'Check the developer console for more information',
  /** Text shown when a diff component crashes during rendering, triggering the error boundary */
  'changes.error-boundary.title': 'Rendering the changes to this field caused an error',
  /* Error description when changes could not be loaded */
  'changes.error-description': "We're unable to load the changes for this document.",
  /** Error title when changes could not be loaded */
  'changes.error-title': 'Something went wrong',
  /** Error message shown when the value of a field is not the expected one */
  'changes.error.incorrect-type-message':
    'Value error: Value is of type "<code>{{actualType}}</code>", expected "<code>{{expectedType}}</code>"',
  /** File diff: Fallback title for the meta info section when there is no original filename to use  */
  'changes.file.meta-info-fallback-title': 'Untitled',
  /** The label displayed to indicate a document's value is different to its base variant. */
  'changes.from-base-variant.label': 'Changed from base variant',
  /** The base-variant mark's tooltip, before the chips naming the base variant and the compared version: "Differs from [Default] [Draft]" */
  'changes.from-base-variant.differs-from': 'Differs from',
  /** In the comparison view, the field mark's tooltip chip naming the version the field is compared with: "Differs from [Reference]" */
  'changes.from-reference.reference': 'Reference',
  /** Image diff: Text shown in tooltip when hovering hotspot that has changed in diff view */
  'changes.image.crop-changed': 'Crop changed',
  /** Image diff: Text shown if the previous image asset was deleted (shouldn't theoretically happen) */
  'changes.image.deleted': 'Image deleted',
  /** Image diff: Text shown if the image failed to be loaded when previewing it */
  'changes.image.error-loading-image': 'Error loading image',
  /** Image diff: Text shown in tooltip when hovering hotspot that has changed in diff view */
  'changes.image.hotspot-changed': 'Hotspot changed',
  /** Image diff: Fallback title for the meta info section when there is no original filename to use  */
  'changes.image.meta-info-fallback-title': 'Untitled',
  /** Image diff: Text shown if no asset has been set for the field (but has metadata changes) */
  'changes.image.no-asset-set': 'Image not set',
  /** Image diff: Text shown when the from/to state has/had no image */
  'changes.image.no-image-placeholder': '(no image)',
  /** Label for the "from" value in the change inspector */
  'changes.inspector.from-label': 'From',
  /** Label for the "meta" (field path, action etc) information in the change inspector */
  'changes.inspector.meta-label': 'Meta',
  /** Label for the "to" value in the change inspector */
  'changes.inspector.to-label': 'To',
  /** Loading author of change in the differences tooltip in the review changes pane */
  'changes.loading-author': 'Loading…',
  /** Loading changes in Review Changes Pane */
  'changes.loading-changes': 'Loading changes…',
  /** Error message shown when the document revision could not be found */
  'changes.missing-since-document-error':
    "We couldn't find the document revision with id: <code>{{revisionId}}</code> you're trying to compare. <Break/> This is probably due to history retention policy of your plan. <Break/> Please select a different <strong>From</strong> entry.",
  /** No Changes description in the Review Changes pane */
  'changes.no-changes-description':
    'Edit the document or select an older version in the timeline to see a list of changes appear in this panel.',
  /** No Changes title in the Review Changes pane */
  'changes.no-changes-title': 'There are no changes',
  /* Label for the tooltip that shows when an action is not selectable*/
  'changes.not-selectable': 'It is not possible to select this event',
  /** Portable Text diff: An annotation was added */
  'changes.portable-text.annotation_added': 'Added annotation',
  /** Portable Text diff: An annotation was changed */
  'changes.portable-text.annotation_changed': 'Changed annotation',
  /** Portable Text diff: An annotation was removed */
  'changes.portable-text.annotation_removed': 'Removed annotation',
  /** Portable Text diff: An annotation was left unchanged */
  'changes.portable-text.annotation_unchanged': 'Unchanged annotation',
  /** Portable Text diff: A block changed from one style to another (eg `normal` to `h1` or similar) */
  'changes.portable-text.block-style-changed':
    'Changed block style from "{{fromStyle}}" to "{{toStyle}}"',
  /** Portable Text diff: Change formatting of text (setting/unsetting marks, eg bold/italic etc) */
  'changes.portable-text.changed-formatting': 'Changed formatting',
  /** Portable Text diff: An empty inline object is part of a change */
  'changes.portable-text.empty-inline-object': 'Empty {{inlineObjectType}}',
  /** Portable Text diff: An empty object is the result of adding/removing an annotation */
  'changes.portable-text.empty-object-annotation': 'Empty {{annotationType}}',
  /** Portable Text diff: Added a block containing no text (eg empty block) */
  'changes.portable-text.empty-text_added': 'Added empty text',
  /** Portable Text diff: Changed a block that contained no text (eg empty block) */
  'changes.portable-text.empty-text_changed': 'Changed empty text',
  /** Portable Text diff: Removed a block containing no text (eg empty block) */
  'changes.portable-text.empty-text_removed': 'Removed empty text',
  /** Portable Text diff: An inline object was added */
  'changes.portable-text.inline-object_added': 'Added inline object',
  /** Portable Text diff: An inline object was changed */
  'changes.portable-text.inline-object_changed': 'Changed inline object',
  /** Portable Text diff: An inline object was removed */
  'changes.portable-text.inline-object_removed': 'Removed inline object',
  /** Portable Text diff: An inline object was left unchanged */
  'changes.portable-text.inline-object_unchanged': 'Unchanged inline object',
  /** Portable Text diff: Added a chunk of text */
  'changes.portable-text.text_added': 'Added text',
  /** Portable Text diff: Removed a chunk of text */
  'changes.portable-text.text_removed': 'Removed text',
  /** Portable Text diff: Annotation has an unknown schema type */
  'changes.portable-text.unknown-annotation-schema-type': 'Unknown schema type',
  /** Portable Text diff: Inline object has an unknown schema type */
  'changes.portable-text.unknown-inline-object-schema-type': 'Unknown schema type',
  /** Label for when the action of the change was a removal, eg a field was cleared, an array item was removed, an asset was deselected or similar */
  'changes.removed-label': 'Removed',
  /** Same Revision Selected description in the Review Changes pane */
  'changes.same-revision-selected-description':
    'You have selected the same <strong>from</strong> and <strong>to</strong> revision, please select different revisions to compare the changes between them.',
  /** Same Revision Selected title in the Review Changes pane */
  'changes.same-revision-selected-title': 'Same revision selected',
  /** Title for the Review Changes pane */
  'changes.title': 'History',
  /** Shown above raw JSON diff for document fields that are not defined in the schema */
  'changes.unknown-schema-field.description':
    'This field is not defined in the schema. Values are shown as JSON.',
  /**The title that will be shown in the badge inside the events when the item is a draft */
  'changes.versions.draft': 'Draft',

  /** --- Common components --- */
  /** Tooltip text for context menu buttons */
  'common.context-menu-button.tooltip': 'Show more',

  /** Default text for dialog cancel button */
  'common.dialog.cancel-button.text': 'Cancel',

  /** Default text for dialog confirm button */
  'common.dialog.confirm-button.text': 'Confirm',

  /** Default text in shared error text */
  'common.error': 'Error',

  /** Default text in shared loader text / spinner lockup */
  'common.loading': 'Loading',

  /** The description of the reconnecting toast, explaining why documents can't be edited */
  'common.reconnecting.toast.description':
    'Documents are read-only until the connection is restored.',
  /** The title of the reconnecting toast */
  'common.reconnecting.toast.title': 'Trying to connect…',

  /** Tooltip when a variant has more than one condition that is not in the configured list. */
  'conditions.mismatch.multiple':
    'This variant uses conditions that are no longer configured. Edit the variant to fix it.',
  /** Tooltip when a stored condition key is not in the configured list. */
  'conditions.mismatch.unknown-key':
    'The condition "{{key}}" is not in the configured list. Edit the variant to fix it.',
  /** Tooltip when a stored condition value is not in the configured list for that key. */
  'conditions.mismatch.unknown-value':
    'The value "{{value}}" is not valid for "{{key}}". Edit the variant to fix it.',

  /** --- Configuration issues --- */

  /** Default label text on configuration issues button */
  'configuration-issues.button.label': 'Configuration issues',
  /** Tooltip displayed on configuration issues button */
  'configuration-issues.button.tooltip': 'Found configuration issues',

  /** The fallback title for an ordering menu item if no localized titles are provided. */
  'default-menu-item.fallback-title': 'Sort by {{title}}',

  /** Title for the default ordering/SortOrder if no orderings are provided and the caption field is found */
  'default-orderings.caption': 'Sort by Caption',
  /** Title for the default ordering/SortOrder if no orderings are provided and the description field is found */
  'default-orderings.description': 'Sort by Description',
  /** Title for the default ordering/SortOrder if no orderings are provided and the header field is found */
  'default-orderings.header': 'Sort by Header',
  /** Title for the default ordering/SortOrder if no orderings are provided and the heading field is found */
  'default-orderings.heading': 'Sort by Heading',
  /** Title for the default ordering/SortOrder if no orderings are provided and the label field is found */
  'default-orderings.label': 'Sort by Label',
  /** Title for the default ordering/SortOrder if no orderings are provided and the name field is found */
  'default-orderings.name': 'Sort by Name',
  /** Title for the default ordering/SortOrder if no orderings are provided and the title field is found */
  'default-orderings.title': 'Sort by Title',

  /** Menu item that opens Studio diagnostics */
  'diagnostics.menu-item': 'Diagnostics',

  /** Label for action that closes divergence inspector */
  'divergence.action.close.label': 'Close',
  /** Label for action that marks divergence as resolved */
  'divergence.action.markResolved.label': 'Ignore',
  /** Label for action that moves inspector to the next divergence in the document */
  'divergence.action.next.label': 'Next',
  /** Label for action that moves inspector to the previous divergence in the document */
  'divergence.action.previous.label': 'Previous',
  /** Label for action that replaces the node's value in the current version with its latest value in the upstream version */
  'divergence.action.takeFromUpstream.label': 'Copy from base',
  /** Verb to describe the node's value changed */
  'divergence.effect.changed': 'changed',
  /** Summary of the change that occurred */
  'divergence.effect.summary': '{{title}} {{effect}} in {{versionName}} version',
  /** Description of the position of the current divergence being inspected, compared to the total count of divergences */
  'divergence.pagination': '{{position}} of {{count}}',
  /** Label for divergence in a single node */
  'divergence.unresolved-divergence_one': 'Unresolved change in {{versionName}} version',
  /** Label for divergences in multiple nodes */
  'divergence.unresolved-divergence_other':
    '{{count}} unresolved changes in {{versionName}} version',

  /** --- Content Variants open beta feedback --- */

  /** The label and tooltip for the icons that open the Content Variants feedback dialog */
  'content-variants.feedback.action': 'Send feedback to Sanity',
  /** The question in the Content Variants feedback dialog that asks how easy the feature is to use */
  'content-variants.feedback.sentiment-label':
    'How easy or difficult is it to create and manage document versions and variants?',
  /** The title of the Content Variants feedback dialog */
  'content-variants.feedback.title': 'Share feedback with Sanity on versions and variants',
  /** The question in the version inventory's feedback dialog in a studio without Content Variants */
  'document-group-inventory.feedback.versions-sentiment-label':
    'How easy or difficult is it to create and manage document versions?',
  /** The title of the version inventory's feedback dialog in a studio without Content Variants */
  'document-group-inventory.feedback.versions-title': 'Share feedback with Sanity on versions',

  /** --- Document inventory --- */

  /** The label for the button that opens the document group inventory */
  'document-group-inventory.action.manage-versions': 'Manage versions',
  /** The title of the document group inventory panel, in its header */
  'document-group-inventory.panel-title': 'Document inventory',
  /**
   * The label used in the feedback dialog asking how easy the document group inventory is to use
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-group-inventory.feedback.sentiment-label':
    'How easy or difficult is the new version inventory to use?',
  /** The label for the input that filters the variants in the document group inventory */
  'document-group-inventory.filter-string.label': 'Filter {{subject}}',
  /** The document inventory title (singular) */
  'document-group-inventory.title': '{{count}} {{subject}}',
  /** The document inventory title (plural) */
  'document-group-inventory.title_one': '{{count}} {{subject}}',
  /** The document inventory title (plural) */
  'document-group-inventory.title_other': '{{count}} {{subject}}',
  /** The label text that indicates an item in the document group inventory is currently being viewed */
  'document-group-inventory.viewing-item-label': 'Editing',

  /** --- Document group --- */

  /** The label given to a document group's base variant */
  'document-group.base-variant': 'Default',
  /** The button in the inventory's action bar that clears the selection */
  'document-group.clear-selection': 'Clear',
  /** The text of the actions that open the variant creation form and confirm the creation */
  'document-group.create-variant': 'Create variant',
  /**
   * Describes the variant creation form's picker for the version the new variant starts from
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  'document-group.create-variant.base-description': 'What it starts from',
  /**
   * The label of the variant creation form's picker for the version the new variant starts from
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  'document-group.create-variant.base-label': 'Document',
  /** An option of the variant creation form's picker for the version to start from, while Content Variants is switched on: the version's variant and the draft, release or published bundle it is in */
  'document-group.create-variant.base-option': '{{variantName}} · {{bundleName}}',
  /**
   * The default option of the variant creation form's picker for the version to start from, listed first: the version nearest to the picked variant and target, resolved when the version is created
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions, which still read it
  'document-group.create-variant.base-option-nearest': 'Nearest version',
  /** The text of the button that closes the variant creation form without creating anything */
  'document-group.create-variant.cancel-button.text': 'Cancel',
  /**
   * The text of the button that creates the variant picked in the variant creation form
   * @deprecated no longer in use: the form's confirm button reads `document-group.create-variant`
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-group.create-variant.confirm': 'Create variant',
  /** The header of the variant creation form. `<DocumentTitle/>` is the title of the document the variant is created for */
  'document-group.create-variant.description': 'New variant of <DocumentTitle/>',
  /** Placeholder of the filter input in the variant creation form's pickers */
  'document-group.create-variant.filter-placeholder': 'Search…',
  /** The tooltip of the info button after the "Start from" title in the variant creation form: what the new version copies */
  'document-group.create-variant.form.base-info':
    'Pick a version to copy, then change only what should differ',
  /** The accessible name of the info button after the "Start from" title in the variant creation form */
  'document-group.create-variant.form.base-info-label': 'About Start from',
  /** The title of the variant creation form's picker for the version the new variant starts from */
  'document-group.create-variant.form.base-label': 'Start from',
  /** The second line of the Drafts row in the variant creation form's "Add to" picker when the picked variant already has a draft, so Drafts cannot be picked */
  'document-group.create-variant.form.drafts-taken': 'Already has a draft',
  /** The second line of the Published row in the variant creation form's "Add to" picker (a workspace with drafts off) when the picked variant is already published, so Published cannot be picked */
  'document-group.create-variant.form.published-taken': 'Already published',
  /** The hint of the variant creation form's picker for the draft or release, shown while nothing is picked */
  'document-group.create-variant.form.target-hint': 'Choose where it goes',
  /** The tooltip of the info button after the "Add to" title in the variant creation form: where the new version goes and when it is published */
  'document-group.create-variant.form.target-info': 'The draft or release this version joins',
  /** The tooltip of the info button after the "Add to" title in a studio with content releases off */
  'document-group.create-variant.form.target-info-no-releases': 'The draft this version joins',
  /** The tooltip of the info button after the "Add to" title in a studio with drafts off, where the new version is published */
  'document-group.create-variant.form.target-info-published':
    'Published, or the release this version joins',
  /** The tooltip of the info button after the "Add to" title in a studio with drafts and content releases off */
  'document-group.create-variant.form.target-info-published-no-releases':
    'This version is published',
  /** The accessible name of the info button after the "Add to" title in the variant creation form */
  'document-group.create-variant.form.target-info-label': 'About Add to',
  /** The title of the variant creation form's picker for the draft or release to create the variant in */
  'document-group.create-variant.form.target-label': 'Add to',
  /** The hint of the variant creation form's picker for the variant definition, shown while nothing is picked */
  'document-group.create-variant.form.variant-hint': 'Choose who sees it',
  /** The tooltip of the info button after the "Variant" title in the variant creation form: who sees the new version */
  'document-group.create-variant.form.variant-info': 'The audience this version is for',
  /** The accessible name of the info button after the "Variant" title in the variant creation form */
  'document-group.create-variant.form.variant-info-label': 'About Variant',
  /**
   * Describes the variant creation form's picker for the draft or release to create the variant in
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  'document-group.create-variant.target-description': 'Where it lives',
  /**
   * The label of the variant creation form's picker for the draft or release to create the variant in
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  'document-group.create-variant.target-label': 'Target',
  /**
   * Describes the variant creation form's picker for the variant definition to create
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  'document-group.create-variant.variant-description': 'Who sees this variant',
  /** The label of the variant creation form's picker for the variant definition to create */
  'document-group.create-variant.variant-label': 'Variant',
  /** Heading of the delete dialog's notice that says why the published Default document can't be deleted yet */
  'document-group.delete.blocked.heading': "The Default document can't be deleted yet",
  /** Reason in the delete dialog's blocked notice: the document has variants, which need their Default document. Counts variants, not copies (singular) */
  'document-group.delete.blocked.variants-reason_one':
    '1 variant exists. Delete the variant first.',
  /** Reason in the delete dialog's blocked notice: the document has variants, which need their Default document. Counts variants, not copies (plural) */
  'document-group.delete.blocked.variants-reason_other':
    '{{count}} variants exist. Delete the variants first.',
  /** Reason in the delete dialog's blocked notice with Content Variants off: the document still has variants (made while it was on), which need it and can't be managed here (singular) */
  'document-group.delete.blocked.variants-off-reason_one':
    '1 variant of this document exists, and Content Variants is off in this studio. Ask an administrator to delete the variant first.',
  /** Reason in the delete dialog's blocked notice with Content Variants off: the document still has variants (made while it was on), which need it and can't be managed here (plural) */
  'document-group.delete.blocked.variants-off-reason_other':
    '{{count}} variants of this document exist, and Content Variants is off in this studio. Ask an administrator to delete the variants first.',
  /** Heading above the versions in the delete dialog that can't be deleted yet */
  'document-group.delete.blocked-versions.heading': "Can't be deleted yet",
  /** The text in the "Cancel" button in the confirm delete dialog that cancels the action */
  'document-group.delete.cancel-button.text': 'Cancel',
  /** Used in `document-group.delete.cdr-summary.title` */
  'document-group.delete.cdr-summary.document-count_one': '1 document',
  /** Used in `document-group.delete.cdr-summary.title` */
  'document-group.delete.cdr-summary.document-count_other': '{{count}} documents',
  /** The text that appears in the subtitle `<summary>` that lists the datasets below the title */
  'document-group.delete.cdr-summary.subtitle_one': 'Dataset: {{datasets}}',
  /** The text that appears in the subtitle `<summary>` that lists the datasets below the title */
  'document-group.delete.cdr-summary.subtitle_other': 'Datasets: {{datasets}}',
  /** The text that appears in the subtitle `<summary>` that lists the datasets below the title */
  'document-group.delete.cdr-summary.subtitle_unavailable_one': 'Unavailable dataset',
  /** The text that appears in the subtitle `<summary>` that lists the datasets below the title */
  'document-group.delete.cdr-summary.subtitle_unavailable_other': 'Unavailable datasets',
  /** The text that appears in the title `<summary>` that includes the list of CDRs (singular) */
  'document-group.delete.cdr-summary.title_one': '{{documentCount}} in another dataset',
  /** The text that appears in the title `<summary>` that includes the list of CDRs (plural) */
  'document-group.delete.cdr-summary.title_other': '{{documentCount}} in {{count}} datasets',
  /** Appears when hovering over the copy button to copy */
  'document-group.delete.cdr-table.copy-id-button.tooltip': 'Copy ID to clipboard',
  /** The header for the dataset column in the list of cross-dataset references found */
  'document-group.delete.cdr-table.dataset.label': 'Dataset',
  /** The header for the document ID column in the list of cross-dataset references found */
  'document-group.delete.cdr-table.document-id.label': 'Document ID',
  /** The toast title when the copy button has been clicked but copying failed */
  'document-group.delete.cdr-table.id-copied-toast.title-failed': 'Failed to copy document ID',
  /** The header for the project ID column in the list of cross-dataset references found */
  'document-group.delete.cdr-table.project-id.label': 'Project ID',
  /** The label given to the delete action */
  'document-group.delete.confirm-button.text': 'Delete',
  /** The label of the delete dialog's confirm action. `count` is the number of versions it deletes (singular) */
  'document-group.delete.confirm-count-button.text_one': 'Delete 1 version',
  /** The label of the delete dialog's confirm action. `count` is the number of versions it deletes (plural) */
  'document-group.delete.confirm-count-button.text_other': 'Delete {{count}} versions',
  /** Header of the delete dialog when only the published Default document is selected */
  'document-group.delete.default-title': 'Delete the Default document?',
  /** Heading above the versions in the delete dialog that the confirm action deletes, shown when some selected versions can't be deleted yet */
  'document-group.delete.deletable-versions.heading': 'Will be deleted',
  /** The message shown after deletion fails */
  'document-group.delete.error.message':
    'An error occurred while attempting to delete this document. This usually means that there are other documents that refer to it.',
  /** Shown if there are references to other documents but the user does not have the permission to see the relevant document IDs */
  'document-group.delete.other-reference-count.title_one': '1 other reference not show',
  /** Shown if there are references to other documents but the user does not have the permission to see the relevant document IDs */
  'document-group.delete.other-reference-count.title_other': '{{count}} other references not shown',
  /** Text in the tooltip of this component if hovering over the info icon */
  'document-group.delete.other-reference-count.tooltip':
    "We can't display metadata for these references due to a missing access token for the related datasets.",
  /** Appears when unable to render a document preview in the referring document list */
  'document-group.delete.preview-item.preview-unavailable.subtitle': 'ID: {{documentId}}',
  /** Appears when unable to render a document preview in the referring document list */
  'document-group.delete.preview-item.preview-unavailable.title': 'Preview unavailable',
  /** Tells the user the count of how many other referring documents there are before listing them. (singular) */
  'document-group.delete.referring-document-count.text_one':
    '1 document refers to “<DocumentTitle/>”',
  /** Tells the user the count of how many other referring documents there are before listing them. (plural) */
  'document-group.delete.referring-document-count.text_other':
    '{{count}} documents refer to “<DocumentTitle/>”',
  /** Describes the list of documents that refer to the one trying to be deleted (delete) */
  'document-group.delete.referring-documents-descriptor.text':
    'You may not be able to delete “<DocumentTitle/>” because the following documents refer to it:',
  /** Header of the delete dialog when some of the selected versions can't be deleted yet. `count` is the number it deletes, `total` the number selected (singular) */
  'document-group.delete.some-of-title_one': 'Delete 1 of {{total}} versions?',
  /** Header of the delete dialog when some of the selected versions can't be deleted yet. `count` is the number it deletes, `total` the number selected (plural) */
  'document-group.delete.some-of-title_other': 'Delete {{count}} of {{total}} versions?',
  /** Header of the delete dialog when the published Default document is not selected (singular) */
  'document-group.delete.question-title_one': 'Delete 1 version?',
  /** Header of the delete dialog when the published Default document is not selected (plural) */
  'document-group.delete.question-title_other': 'Delete {{count}} versions?',
  /** @deprecated no longer in use. Header of the delete dialog. `count` controls pluralization; `subject` is a translated noun (see `document-group.subject.*`) (singular) */
  // oxlint-disable-next-line no-deprecated -- kept so no locale key is ever removed
  'document-group.delete.title_one': 'Delete {{count}} {{subject}}',
  /** @deprecated no longer in use. Header of the delete dialog. `count` controls pluralization; `subject` is a translated noun (see `document-group.subject.*`) (plural) */
  // oxlint-disable-next-line no-deprecated -- kept so no locale key is ever removed
  'document-group.delete.title_other': 'Delete {{count}} {{subject}}',
  /** Header of the delete dialog when the published Default document is selected along with other versions (singular) */
  'document-group.delete.with-default-title_one':
    'Delete {{count}} version, including the Default?',
  /** Header of the delete dialog when the published Default document is selected along with other versions (plural) */
  'document-group.delete.with-default-title_other':
    'Delete {{count}} versions, including the Default?',
  /** The label for the action that clears every selected variant in the document group inventory */
  'document-group.deselect-all': 'Deselect all',
  /** An audience row in the versions flyout, detail: when the audience was last edited, for one that was never published ("edited 2 hr ago") */
  'document-group.flyout.audience.detail.edited': 'edited {{date}}',
  /** An audience row in the versions flyout, detail: the unscheduled release the audience is waiting in, for one that was never published */
  'document-group.flyout.audience.detail.in-release': 'in {{releaseTitle}}',
  /** An audience row in the versions flyout, detail: how many other releases the audience is in (singular) */
  'document-group.flyout.audience.detail.more-releases_one': '+{{count}} release',
  /** An audience row in the versions flyout, detail: how many other releases the audience is in (plural) */
  'document-group.flyout.audience.detail.more-releases_other': '+{{count}} releases',
  /** An audience row in the versions flyout, detail: the release the audience is waiting in has no publish time */
  'document-group.flyout.audience.detail.no-date-set': 'no date set',
  /** An audience row in the versions flyout, detail: the audience also has a draft, which does not go out with the scheduled release */
  'document-group.flyout.audience.detail.unpublished-edits': 'unpublished edits',
  /** An audience row in the versions flyout, lead: the audience was never published and goes live for the first time when a scheduled release publishes. `date` is the release's publish time */
  'document-group.flyout.audience.lead.first-publish-scheduled': 'First publish scheduled {{date}}',
  /** An audience row in the versions flyout, lead: nothing is live for this audience yet */
  'document-group.flyout.audience.lead.not-published-yet': 'Not published yet',
  /** An audience row in the versions flyout, lead: published, nothing pending. `date` is a relative time ("3 wk ago") */
  'document-group.flyout.audience.lead.published': 'Published {{date}}',
  /** An audience row in the versions flyout, lead: a draft that is not published yet */
  'document-group.flyout.audience.lead.unpublished-edits': 'Unpublished edits',
  /** An audience row in the versions flyout, lead: what is published changes when a scheduled release publishes. `date` is the release's publish time */
  'document-group.flyout.audience.lead.update-scheduled': 'Update scheduled {{date}}',
  /** An audience row in the versions flyout, lead: a published audience has an update in a release with no publish time */
  'document-group.flyout.audience.lead.update-waiting': 'Update waiting in {{releaseTitle}}',
  /** An audience row in the versions flyout, lead: a scheduled release with this audience in it has gone out. `date` is a relative time ("2 hr ago") */
  'document-group.flyout.audience.lead.updated': 'Updated {{date}}',
  /** Tooltip and accessible name of the avatars on a row of the versions flyout: one person is editing that audience */
  'document-group.flyout.avatars.one': '{{displayName}} is editing',
  /** Tooltip and accessible name of the avatars on a row of the versions flyout: more than one person is editing that audience. `count` is the number of other people (singular) */
  'document-group.flyout.avatars.other_one': '{{displayName}} and {{count}} other are editing',
  /** Tooltip and accessible name of the avatars on a row of the versions flyout: more than one person is editing that audience. `count` is the number of other people (plural) */
  'document-group.flyout.avatars.other_other': '{{displayName}} and {{count}} others are editing',
  /** The count at the end of the versions flyout's last row, when the flyout lists only its first audiences: how many it does not show */
  'document-group.flyout.footer.hidden-count': '+{{count}}',
  /** The accessible name of that count (singular) */
  'document-group.flyout.footer.hidden-count.aria-label_one': '{{count}} more',
  /** The accessible name of that count (plural) */
  'document-group.flyout.footer.hidden-count.aria-label_other': '{{count}} more',
  /** The last row of the versions flyout on a document list row, when the inventory has more than the flyout shows: opens the document group inventory */
  'document-group.flyout.manage-all-versions': 'Manage all versions',
  /** Accessible name of the versions flyout on a document list row */
  'document-group.flyout.title': 'Versions',
  /** Accessible summary of a search result's or reference preview's status marks, while the document group inventory is enabled (one version) */
  'document-group.marks.label_one': '{{count}} version',
  /** Accessible summary of a search result's or reference preview's status marks, while the document group inventory is enabled (several versions) */
  'document-group.marks.label_other': '{{count}} versions',
  /** The number of variants currently selected in the document group inventory */
  /** Accessible name of a group checkbox in the document group inventory, which selects every version in the group */
  'document-group.select-group': 'Select all in {{name}}',
  /** Accessible name of a version's checkbox in the document group inventory */
  'document-group.select-version': 'Select {{name}}',
  /**
   * The second line of a set header in the document group inventory when none of its versions can be selected because its release is scheduled. Short, so it fits the narrow panel; the checkbox's tooltip has the full reason
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-group.select.blocked.scheduled-release-note': "Scheduled, so it can't be changed",
  /** Why a version in a scheduled release cannot be selected for deletion in the document group inventory */
  'document-group.select.blocked.scheduled-release':
    'Scheduled · unschedule the release to change this version',
  /** The tooltip on the lock of a set header whose release is scheduled, so none of its versions can be selected */
  'document-group.select.blocked.scheduled-release-group':
    'Scheduled · unschedule the release to change these versions',
  /** Why a version in a scheduled draft (a release of one document) cannot be selected for deletion in the document group inventory */
  'document-group.select.blocked.scheduled-draft':
    'Scheduled to publish · pause the schedule to change this version',
  /** The tooltip on the lock of a set header whose scheduled draft is scheduled, so none of its versions can be selected */
  'document-group.select.blocked.scheduled-draft-group':
    'Scheduled to publish · pause the schedule to change these versions',
  /** The action in the header of a scheduled release's set in the inventory: opens a dialog that unschedules the release */
  'document-group.release.unschedule.action': 'Unschedule',
  /** The tooltip of that action */
  'document-group.release.unschedule.tooltip':
    'Unschedule the release so its versions can be changed',
  /** The title of the dialog that unschedules a release from the inventory. `title` is the release's title */
  'document-group.release.unschedule.title': 'Unschedule {{title}}?',
  /** The text of that dialog: unscheduling acts on every document in the release */
  'document-group.release.unschedule.description':
    'Every document in this release stops being scheduled, not only this one. You can schedule the release again from Releases.',
  /** The confirm button of that dialog */
  'document-group.release.unschedule.confirm': 'Unschedule release',
  /** The toast when unscheduling a release from the inventory fails. `title` is the release's title */
  'document-group.release.unschedule.error': 'Could not unschedule {{title}}',
  /** The action in the header of a scheduled draft's set in the inventory: opens a dialog that pauses its schedule, as Studio calls unscheduling a scheduled draft */
  'document-group.scheduled-draft.pause.action': 'Pause',
  /** The tooltip of that action */
  'document-group.scheduled-draft.pause.tooltip':
    'Pause the schedule so this document can be changed',
  /** The title of the dialog that pauses a scheduled draft from the inventory */
  'document-group.scheduled-draft.pause.title': 'Pause the scheduled publish?',
  /** The text of that dialog: only this document is affected, and the publish date is kept */
  'document-group.scheduled-draft.pause.description':
    'This document stops being scheduled. Its publish date is kept, so you can schedule it again from Scheduled drafts.',
  /** The confirm button of that dialog */
  'document-group.scheduled-draft.pause.confirm': 'Pause schedule',
  /** The toast when pausing a scheduled draft from the inventory fails */
  'document-group.scheduled-draft.pause.error': 'Could not pause the scheduled publish',
  /** The action in the header of a paused scheduled draft's set in the inventory: opens the schedule dialog to schedule it again */
  'document-group.scheduled-draft.schedule.action': 'Schedule',
  /** The tooltip of that action */
  'document-group.scheduled-draft.schedule.tooltip': 'Schedule this document to publish again',
  /** The tooltip of that action while the version has validation errors, which keep it from being scheduled */
  'document-group.scheduled-draft.schedule.validation-errors':
    'Fix the validation errors in this version before you schedule it',
  /** The toast when scheduling a paused scheduled draft from the inventory fails */
  'document-group.scheduled-draft.schedule.error': 'Could not schedule the publish',
  /** The number of variants currently selected in the document group inventory */
  'document-group.selected-count': '{{count}} selected',
  /** Last line of the document versions popover, counting the versions it does not list (singular) */
  'document-group.status.more_one': 'and {{count}} more version',
  /** Last line of the document versions popover, counting the versions it does not list (plural) */
  'document-group.status.more_other': 'and {{count}} more versions',
  /** Translated noun used as the `{{subject}}` value in document group strings such as `document-group.delete.title` (singular) */
  'document-group.subject.variant_one': 'variant',
  /** Translated noun used as the `{{subject}}` value in document group strings such as `document-group.delete.title` (plural) */
  'document-group.subject.variant_other': 'variants',
  /** Translated noun used as the `{{subject}}` value in document group strings such as `document-group.delete.title` (singular) */
  'document-group.subject.version_one': 'version',
  /** Translated noun used as the `{{subject}}` value in document group strings such as `document-group.delete.title` (plural) */
  'document-group.subject.version_other': 'versions',
  /** A version that was never published: its status line, with `status` the usual edited text, followed by a note */
  'document-group.version.not-published-yet': '{{status}} · not published yet',
  /**
   * The second line of the inventory's ghost row: in Drafts, the open audience has no draft yet, and
   * the first edit in the form creates it
   */
  'document-group.version.pending-draft': 'Not created yet',
  /** The tooltip on the inventory's ghost row, which says how its draft gets created */
  'document-group.version.pending-draft.tooltip': 'Edit the form to create this draft',
  /** Accessible name of the avatars on a version row in the document group inventory, naming the people who have that version open (singular) */
  'document-group.version.presence_one': '{{names}} has this version open',
  /** Accessible name of the avatars on a version row in the document group inventory, naming the people who have that version open (plural) */
  'document-group.version.presence_other': '{{names}} have this version open',
  /** The label text that indicates a version in the document group is served for the selected perspective and variant */
  'document-group.version.served': 'Served',
  /** The label text that indicates a base version in the document group is served because the selected variant has no version */
  'document-group.version.served-instead': 'Served instead',
  /** The tooltip for the badges that indicate which version in the document group is served for the selected perspective and variant */
  'document-group.version.served.tooltip':
    'A visitor matching the selected perspective will see this version.',

  /** Label to show in the document footer indicating the creation date of the document */
  'document-status.created': 'Created {{date}}',

  /** Label to show in the document status indicating the date of the status */
  'document-status.date': '{{date}}',
  /** Label to show in the document footer indicating the last edited date of the document */
  'document-status.edited': 'Edited {{date}}',
  /** Label to show in the document footer status line when a document was last published */
  'document-status.last-published': 'Last published',
  /** Label to show in the document footer indicating the document is not published*/
  'document-status.not-published': 'Not published',
  /** Label to show in the document footer indicating the published date of the document */
  'document-status.published': 'Edited {{date}}',
  /** Label to show in document versions status for a published (non-live-edit) document */
  'document-status.published-at': 'Published {{date}}',
  /** Label to show in the document footer indicating the revision from date of the document */
  'document-status.revision-from': 'Revision from <em>{{date}}</em>',

  /** Label to show in the document footer indicating that the revision was not found */
  'document-status.revision-not-found': 'Revision not found',
  /** Accessible label of the outline diamond on a document list row: the document has no version for the selected variant, so its status marks describe the Default version. `variant` is the variant's title */
  'document-status.variant-mark.no-version': 'No {{variant}} version, showing Default',
  /** Accessible label of the filled diamond on a document list row: the status marks describe the document's version for the selected variant. `variant` is the variant's title */
  'document-status.variant-mark.version': '{{variant}} version',

  /** Toast description shown when saving changes is taking longer than expected */
  'document-store.slow-commit.description': 'Your changes are still being saved.',
  /** Toast title shown when saving changes is taking longer than expected */
  'document-store.slow-commit.title': 'Saving is taking longer than expected',

  /** Toast title shown when a document's initial value could not be resolved */
  'document.initial-value.error.title': 'Could not resolve initial value',
  /**
   * Toast description shown when a document's initial value could not be
   * resolved. Includes the underlying error message.
   */
  'document.initial-value.error.description':
    'The document opened with an empty value. {{errorMessage}}',

  /** Label to indicate that a document type was not found */
  'document.type.not-found': 'Document type "{{type}}" not found',

  /** Error message shown when an action cannot be performed */
  'errors.unable-to-perform-action': 'Unable to perform this action',

  /** The value of the <code>_key</code> property must be a unique string. */
  'form.error.duplicate-keys-alert.details.additional-description':
    'The value of the <code>_key</code> property must be a unique string.',
  /** This usually happens when items are created using an API client, and the <code>_key</code> property of each elements has been generated non-uniquely. */
  'form.error.duplicate-keys-alert.details.description':
    'This usually happens when items are created using an API client, and the <code>_key</code> property of each elements has been generated non-uniquely.',
  /** Developer info */
  'form.error.duplicate-keys-alert.details.title': 'Developer info',
  /** Generate unique keys */
  'form.error.duplicate-keys-alert.generate-button.text': 'Generate unique keys',
  /** Several items in this list share the same identifier (key). Every item must have an unique identifier. */
  'form.error.duplicate-keys-alert.summary':
    'Several items in this list share the same identifier (key). Every item must have an unique identifier.',
  /** Non-unique keys */
  'form.error.duplicate-keys-alert.title': 'Non-unique keys',
  /** Error text shown when a field with a given name cannot be found in the schema or is conditionally hidden but explicitly told to render  */
  'form.error.field-not-found':
    'Field "{{fieldName}}" not found among members – verify that it is defined in the schema and that it has not been conditionally hidden.',
  /** Add missing keys */
  'form.error.missing-keys-alert.add-button.text': 'Add missing keys',
  /** The value of the <code>_key</code> property must be a unique string. */
  'form.error.missing-keys-alert.details.additional-description':
    'The value of the <code>_key</code> property must be a unique string.',
  /** This usually happens when items are created using an API client, and the <code>_key</code> property has not been included. */
  'form.error.missing-keys-alert.details.description':
    'This usually happens when items are created using an API client, and the <code>_key</code> property has not been included.',
  /** Developer info */
  'form.error.missing-keys-alert.details.title': 'Developer info',
  /** Some items in the list are missing their keys. This must be fixed in order to edit the list. */
  'form.error.missing-keys-alert.summary':
    'Some items in the list are missing their keys. This must be fixed in order to edit the list.',
  /** Missing keys */
  'form.error.missing-keys-alert.title': 'Missing keys',
  /** This usually happens when items are created using an API client, or when a custom input component has added invalid data to the list. */
  'form.error.mixed-array-alert.details.description':
    'This usually happens when items are created using an API client, or when a custom input component has added invalid data to the list.',
  /** Developer info */
  'form.error.mixed-array-alert.details.title': 'Developer info',
  /**  Remove non-object values */
  'form.error.mixed-array-alert.remove-button.text': 'Remove non-object values',
  /** Some items in this list are not objects. This must be fixed in order to edit the list. */
  'form.error.mixed-array-alert.summary':
    'Some items in this list are not objects. This must be fixed in order to edit the list.',
  /** Invalid list values */
  'form.error.mixed-array-alert.title': 'Invalid list values',
  /** Error text shown when form is unable to find an array item at a given indexed path */
  'form.error.no-array-item-at-index':
    'No array item at index <code>{{index}}</code> found at path <code>{{path}}</code>',
  /** Error text shown when form is unable to find an array item at a given keyed path */
  'form.error.no-array-item-at-key':
    'No array item with `_key` <code>"{{key}}"</code> found at path <code>{{path}}</code>',
  /** The title above the error call stack output related to the crash */
  'form.error.unhandled-runtime-error.call-stack.title': 'Call Stack:',
  /** The title above the error component stack provided by React's underlying ErrorBoundary component */
  'form.error.unhandled-runtime-error.component-stack.title': 'Component Stack:',
  /** The error message for the unhandled error that crashed the Input component during render */
  'form.error.unhandled-runtime-error.error-message': 'Error: {{message}}',
  /** The title for the error card rendered inside a field in place of a crashing input */
  'form.error.unhandled-runtime-error.title': 'Unhandled Runtime Error',
  /** Tooltip / accessible label for the field actions overflow menu button */
  'form.field.actions-menu.title': 'Field actions',
  /** Form field deprecated label */
  'form.field.deprecated-label': 'deprecated',
  /** Fallback title shown above field if it has no defined title */
  'form.field.untitled-field-label': 'Untitled',
  /** Accessibility label for the icon that indicates the field has a validation error */
  'form.validation.has-error-aria-label': 'Has error',
  /** Accessibility label for the icon that indicates the field has validation information */
  'form.validation.has-info-aria-label': 'Has information',
  /** Accessibility label for the icon that indicates the field has a validation warning */
  'form.validation.has-warning-aria-label': 'Has warning',
  /** Text shown when summarizing validation information, when the field has one or more errors */
  'form.validation.summary.errors-count_one': '{{count}} error',
  'form.validation.summary.errors-count_other': '{{count}} errors',
  /** Text shown when summarizing validation information, when the field has one or more warnings */
  'form.validation.summary.warnings-count_one': '{{count}} warning',
  'form.validation.summary.warnings-count_other': '{{count}} warnings',

  /** Tooltip for free trial navbar button indicating remaining days */
  'free-trial.tooltip.days-count_one': '{{count}} day left in trial',
  'free-trial.tooltip.days-count_other': '{{count}} days left in trial',
  /** Tooltip for free trial navbar button, once trial has ended */
  'free-trial.tooltip.trial-finished': 'Upgrade your project',

  /**
   * Label for "contact sales" call to action
   * These are titles for fallback links in the event the help & resources endpoint isn't able to be fetched
   */
  'help-resources.action.contact-sales': 'Contact sales',

  /**
   * Label for "help and support" call to action
   * These are titles for fallback links in the event the help & resources endpoint isn't able to be fetched
   */
  'help-resources.action.help-and-support': 'Help and support',

  /**
   * Label for "join our community" call to action
   * These are titles for fallback links in the event the help & resources endpoint isn't able to be fetched
   */
  'help-resources.action.join-our-community': 'Join our community',

  /** Information for what the latest sanity version is */
  'help-resources.latest-sanity-version': 'Latest version is v{{latestVersion}}',

  /** Text for link to register a studio */
  'help-resources.register-studio': 'Register studio',

  /** Name of the sanity studio */
  'help-resources.studio': 'Sanity Studio',

  /** Menu item for registered studios (i.e. copies app id) */
  'help-resources.studio-app-id': 'App id',

  /** Menu item for reloading Studio to update */
  'help-resources.studio-auto-update-now': 'Reload to update to v{{newVersion}}',

  /** Information for what studio version the current studio is running */
  'help-resources.studio-version': 'Sanity Studio v{{studioVersion}}',
  /** Subtitle for the studio version menu item when the running or pinned version is deprecated */
  'help-resources.studio-version-deprecated': 'v{{version}} is deprecated',

  /** Title for help and resources menus */
  'help-resources.title': 'Help and resources',

  /** Label for studio's which are up to date */
  'help-resources.up-to-date': 'Up to date',

  /** Version text */
  'help-resources.version': 'v{{version}}',
  /** Accessibility label for the close button of the incoming references inspector */
  'incoming-references.close-button-aria-label': 'Close incoming references',
  /**Incoming references inspector title */
  'incoming-references.title': 'Incoming references',

  /** Text for button to cancel an ongoing upload */
  'input.files.common.cancel-upload': 'Cancel',
  /** Text for menuitem upload button default asset source */
  'input.files.common.upload-placeholder.file-input-button.default-source.badge': 'Default',
  /** Text for file input button in upload placeholder */
  'input.files.common.upload-placeholder.file-input-button.text': 'Upload',
  /** Uploading <FileName/> */
  'input.files.common.upload-progress': 'Uploading <FileName/>',
  /** The referenced document cannot be opened, because the URL failed to be resolved */
  'input.reference.document-cannot-be-opened.failed-to-resolve-url':
    'This document cannot be opened (unable to resolve URL to Studio)',
  /** Label for adding item after a specific array item */
  'inputs.array.action.add-after': 'Add item after',
  /** Label for adding item before a specific array item */
  'inputs.array.action.add-before': 'Add item before',
  /** Label for adding array item action when the schema allows for only one schema type */
  'inputs.array.action.add-item': 'Add item',
  /**
   * Label for adding one array item action when the schema allows for multiple schema types,
   * eg. will prompt the user to select a type once triggered
   */
  'inputs.array.action.add-item-select-type': 'Add item...',
  /** Label for copying an array item  */
  'inputs.array.action.copy': 'Copy',
  /** Array drag handle button tooltip */
  'inputs.array.action.drag.tooltip': 'Drag to re-order',
  /** Label for duplicating an array item  */
  'inputs.array.action.duplicate': 'Duplicate',
  /** Label for editing the item of a specific type, eg "Edit Person" */
  'inputs.array.action.edit': 'Edit {{itemTypeTitle}}',
  /** Tooltip text explaining why adding items is disabled when array max is reached */
  'inputs.array.action.max-reached': 'Maximum items reached',
  /** Label for removing an array item action  */
  'inputs.array.action.remove': 'Remove',
  /** Label for removing action when an array item has an error  */
  'inputs.array.action.remove-invalid-item': 'Remove',
  /** Label for expanding a collapsed array to show every item */
  'inputs.array.action.show-all-items_one': 'Show 1 item',
  /** Label for expanding a collapsed array to show every item */
  'inputs.array.action.show-all-items_other': 'Show all {{count}} items',
  /** Label for collapsing an expanded array back to a limited number of items */
  'inputs.array.action.show-fewer-items': 'Show fewer items',
  /** Label for viewing the item of a specific type, eg "View Person" */
  'inputs.array.action.view': 'View {{itemTypeTitle}}',
  /** Error description for the array item tooltip that explains that the current item can still be moved or deleted but not edited since the schema definition is not found */
  'inputs.array.error.can-delete-but-no-edit-description':
    'You can still move or delete this item, but it cannot be edited since the schema definition for its type is nowhere to be found.',
  /** Error description for toast when array could not resolve the initial value */
  'inputs.array.error.cannot-resolve-initial-value-description':
    'Unable to resolve initial value for type: {{schemaTypeTitle}}: {{errorMessage}}.',
  /** Error label for toast when array could not resolve the initial value */
  'inputs.array.error.cannot-resolve-initial-value-title': 'Unable to resolve initial value',
  /** Error label for toast when trying to upload one array item of a type that cannot be converted to array */
  'inputs.array.error.cannot-upload-unable-to-convert_one':
    "The following item can't be uploaded because there's no known conversion from content type to array item:",
  /** Error label for toast when trying to upload multiple array items of a type that cannot be converted to array */
  'inputs.array.error.cannot-upload-unable-to-convert_other':
    "The following items can't be uploaded because there's no known conversion from content types to array item:",
  /** Error description for the array item tooltip that explains that the current type item is not valid for the list  */
  'inputs.array.error.current-schema-not-declare-description':
    'The current schema does not declare items of type <code>{{typeName}}</code> as valid for this list. This could mean that the type has been removed as a valid item type, or that someone else has added it to their own local schema that is not yet deployed.',
  /** Error description to show how the item is being represented in the json format */
  'inputs.array.error.json-representation-description': 'JSON representation of this item:',
  /** Error description for the array item tooltip that explains what the error means with more context */
  'inputs.array.error.type-is-incompatible-prompt':
    'Item of type <code>{{typeName}}</code> not valid for this list',
  /** Error title for when an item type within an array input is incompatible, used in the tooltip */
  'inputs.array.error.type-is-incompatible-title': 'Why is this happening?',
  /** Error label for unexpected errors in the Array Input */
  'inputs.array.error.unexpected-error': 'Unexpected Error: {{error}}',
  /** Label for the array insert menu all items filter  */
  'inputs.array.insert-menu.filter.all-items': 'All',
  /** Label for when the array insert menu search shows no items */
  'inputs.array.insert-menu.search.no-results': 'No items found',
  /** Placeholder for the array insert menu search field */
  'inputs.array.insert-menu.search.placeholder': 'Search',
  /** Tooltip for the array insert menu grid view toggle */
  'inputs.array.insert-menu.toggle-grid-view.tooltip': 'Toggle grid view',
  /** Tooltip for the array insert menu list view toggle */
  'inputs.array.insert-menu.toggle-list-view.tooltip': 'Toggle list view',
  /** Label for when the array input doesn't have any items */
  'inputs.array.no-items-label': 'No items',
  /** Label for read only array fields */
  'inputs.array.read-only-label': 'This field is read-only',
  /** Label for when the array input is resolving the initial value for the item */
  'inputs.array.resolving-initial-value': 'Resolving initial value…',
  /** Tooltip content when boolean input is disabled */
  'inputs.boolean.disabled': 'Disabled',
  /** Warning label when selected datetime is in the past */
  'inputs.dateTime.past-date-warning': 'Select a date in the future.',
  /** Placeholder value for datetime input */
  'inputs.datetime.placeholder': 'e.g. {{example}}',
  /** Acessibility label for button to open file options menu */
  'inputs.file.actions-menu.file-options.aria-label': 'Open file options menu',
  /** Unknown member kind: `{{kind}}` */
  'inputs.file.error.unknown-member-kind': 'Unknown member kind: {{kind}}',
  /** The value of this field is not a valid file. Resetting this field will let you choose a new file. */
  'inputs.file.invalid-file-warning.description':
    'The value of this field is not a valid file. Resetting this field will let you choose a new file.',
  /** Reset value */
  'inputs.file.invalid-file-warning.reset-button.text': 'Reset value',
  /** Invalid file value */
  'inputs.file.invalid-file-warning.title': 'Invalid file value',
  /** The upload could not be completed at this time. */
  'inputs.file.upload-failed.description': 'The upload could not be completed at this time.',
  /** Upload failed */
  'inputs.file.upload-failed.title': 'Upload failed',
  /** Private access policy badge label */
  'inputs.files.common.access-policy.private.label': 'Private asset',
  /** Private access policy badge tooltip */
  'inputs.files.common.access-policy.private.tooltip': 'CDN access limited to signed URLs',
  /** Clear field */
  'inputs.files.common.actions-menu.clear-field.label': 'Clear field',
  /** Copy URL */
  'inputs.files.common.actions-menu.copy-url.label': 'Copy URL',
  /** Download */
  'inputs.files.common.actions-menu.download.label': 'Download',
  /** The URL is copied to the clipboard */
  'inputs.files.common.actions-menu.notification.url-copied': 'The URL is copied to the clipboard',
  /** Open in source */
  'inputs.files.common.actions-menu.open-in-source.label': 'Open in {{sourceName}}',
  /** Replace */
  'inputs.files.common.actions-menu.replace.label': 'Replace',
  /** Upload */
  'inputs.files.common.actions-menu.upload.label': 'Upload',
  /** Drop to upload */
  'inputs.files.common.drop-message.drop-to-upload': 'Drop to upload',
  /** Drop to upload `{{count}}` file */
  'inputs.files.common.drop-message.drop-to-upload-multi_one': 'Drop to upload {{count}} file',
  /** Drop to upload `{{count}}` files */
  'inputs.files.common.drop-message.drop-to-upload-multi_other': 'Drop to upload {{count}} files',
  /** Can't upload this file here */
  'inputs.files.common.drop-message.drop-to-upload.no-accepted-file-message_one':
    "Can't upload this file here",
  /** Can't upload any of these files here */
  'inputs.files.common.drop-message.drop-to-upload.no-accepted-file-message_other':
    "Can't upload any of these files here",
  /** `{{count}}` file can't be uploaded here */
  'inputs.files.common.drop-message.drop-to-upload.rejected-file-message_one':
    "{{count}} file can't be uploaded here",
  /** `{{count}}` files can't be uploaded here */
  'inputs.files.common.drop-message.drop-to-upload.rejected-file-message_other':
    "{{count}} files can't be uploaded here",
  /** Cannot upload `{{count}}` files */
  'inputs.files.common.placeholder.cannot-upload-some-files_one': 'Cannot upload file',
  'inputs.files.common.placeholder.cannot-upload-some-files_other': 'Cannot upload {{count}} files',
  /** Drag or paste type here */
  'inputs.files.common.placeholder.drag-or-paste-to-upload_file': 'Drag or paste file here',
  /** Drag or paste image here */
  'inputs.files.common.placeholder.drag-or-paste-to-upload_image': 'Drag or paste image here',
  /** Drop to upload file */
  'inputs.files.common.placeholder.drop-to-upload_file': 'Drop to upload file',
  /** Drop to upload image */
  'inputs.files.common.placeholder.drop-to-upload_image': 'Drop to upload image',
  /** Read only */
  'inputs.files.common.placeholder.read-only': 'Read only',
  /** Select asset source destination for files to upload */
  'inputs.files.common.placeholder.select-asset-source-upload-destination': 'Upload files to:',
  /** Can't upload files here */
  'inputs.files.common.placeholder.upload-not-supported': "Can't upload files here",
  /** Clear upload */
  'inputs.files.common.stale-upload-warning.clear': 'Clear upload',
  /** An upload has made no progress for at least `{{staleThresholdMinutes}}` minutes and likely got interrupted. You can safely clear the incomplete upload and try uploading again. */
  'inputs.files.common.stale-upload-warning.description':
    'An upload has made no progress for at least {{staleThresholdMinutes}} minutes and likely got interrupted. You can safely clear the incomplete upload and try uploading again.',
  /** Incomplete upload */
  'inputs.files.common.stale-upload-warning.title': 'Incomplete upload',
  /** Select file */
  'inputs.files.select-dialog.title': 'Select file for "{{targetTitle}}"',
  /** Tooltip text for action to crop image */
  'inputs.image.actions-menu.crop-image-tooltip': 'Crop image',
  /** Accessibility label for button to open image edit dialog */
  'inputs.image.actions-menu.edit-details.aria-label': 'Open image edit dialog',
  /** Accessibility label for button to open image options menu */
  'inputs.image.actions-menu.options.aria-label': 'Open image options menu',
  /** Cannot upload this file here */
  'inputs.image.drag-overlay.cannot-upload-here': 'Cannot upload this file here',
  /** Drop image to upload */
  'inputs.image.drag-overlay.drop-to-upload-image': 'Drop image to upload',
  /** This field is read only */
  'inputs.image.drag-overlay.this-field-is-read-only': 'This field is read only',
  /** Image could not be loaded due to possible access restrictions */
  'inputs.image.error.possible-access-restriction':
    'Could not load image. This may be due to access restrictions.',
  /** Unknown member kind: `{{kind}}` */
  'inputs.image.error.unknown-member-kind': 'Unknown member kind: {{kind}}',
  /** Edit hotspot and crop */
  'inputs.image.hotspot-dialog.title': 'Edit hotspot and crop',
  /** The value of this field is not a valid image. Resetting this field will let you choose a new image. */
  'inputs.image.invalid-image-warning.description':
    'The value of this field is not a valid image. Resetting this field will let you choose a new image.',
  /** Reset value */
  'inputs.image.invalid-image-warning.reset-button.text': 'Reset value',
  /** Invalid image value */
  'inputs.image.invalid-image-warning.title': 'Invalid image value',
  /** Preview of uploaded image */
  'inputs.image.preview-uploaded-image': 'Preview of uploaded image',
  /** Select image */
  'inputs.image.select-dialog.title': 'Select image for "{{targetTitle}}"',
  /** The upload could not be completed at this time. */
  'inputs.image.upload-error.description': 'The upload could not be completed at this time.',
  /** Upload failed */
  'inputs.image.upload-error.title': 'Upload failed',
  /** Adjust the rectangle to crop image. Adjust the circle to specify the area that should always be visible. */
  'inputs.imagetool.description':
    'Adjust the rectangle to crop image. Adjust the circle to specify the area that should always be visible.',
  /** Error: `{{errorMessage}}` */
  'inputs.imagetool.load-error': 'Error: {{errorMessage}}',
  /** Hotspot & Crop */
  'inputs.imagetool.title': 'Hotspot & Crop',
  /** Warnings displayed to developers when using the crop/hotspot tool on vector images, notifying them that crops/hotspot are not respected when serving the image in vector format. For the crop/hotspot to apply, images must be served in a raster format such as JPG or PNG, by appending eg `fm=jpg` to the image url, or calling `format('jpg')` if using `@sanity/image-url` */
  'inputs.imagetool.vector-warning.developer-info': `The Asset Pipeline does not support hotspot and crop for vector formats. To enable hotspot & crop, output this image to any of the supported raster formats. For example: <code>fm=jpg</code> to the <ImageUrlDocumentationLink>image URL</ImageUrlDocumentationLink> or call <code>.format('png')</code> with <ImageUrlPackageDocumentationLink>@sanity/image-url</ImageUrlPackageDocumentationLink>.`,
  /** See developer info */
  'inputs.imagetool.vector-warning.expand-developer-info': 'See developer info',
  /** Gotcha: Serving vector images with hotspot and crop from the Sanity Image API */
  'inputs.imagetool.vector-warning.title':
    "Warning: Hotspot and crop might not be applied to this image where it's presented.",
  /** Convert to `{{targetType}}` */
  'inputs.invalid-value.convert-button.text': 'Convert to {{targetType}}',
  /** The current value (<code>`{{actualType}}`</code>) */
  'inputs.invalid-value.current-type': 'The current value (<code>{{actualType}}</code>)',
  /** The property value is stored as a value type that does not match the expected type. */
  'inputs.invalid-value.description':
    'The property value is stored as a value type that does not match the expected type.',
  /** The value of this property must be of type <code>`{{validType}}`</code> according to the schema. */
  'inputs.invalid-value.details.description':
    'The value of this property must be of type <code>{{validType}}</code> according to the schema.',
  /** Only the following types are valid here according to schema: */
  'inputs.invalid-value.details.multi-type-description':
    'Only the following types are valid here according to schema:',
  /** Mismatching value types typically occur when the schema has recently been changed. */
  'inputs.invalid-value.details.possible-reason':
    'Mismatching value types typically occur when the schema has recently been changed.',
  /** Developer info */
  'inputs.invalid-value.details.title': 'Developer info',
  /** -- Invalid Value Input -- */
  /** Reset value */
  'inputs.invalid-value.reset-button.text': 'Reset value',
  /** Invalid property value */
  'inputs.invalid-value.title': 'Invalid property value',
  /** Title for the "All fields" field group */
  'inputs.object.field-group-tabs.all-fields-title': 'All fields',
  /** Aria label for the "Field groups" select control on smaller screens */
  'inputs.object.field-group-tabs.aria-label': 'Field groups',
  /** Text shown in field group select for a group with error validation */
  'inputs.object.field-group-tabs.validation-error': 'error',
  /** Text shown in field group select for a group with info validation */
  'inputs.object.field-group-tabs.validation-info': 'info',
  /** Text shown in field group select for a group with warning validation */
  'inputs.object.field-group-tabs.validation-warning': 'warning',
  /** Read-only field description */
  'inputs.object.unknown-fields.read-only.description':
    'This field is <strong>read only</strong> according to the document’s schema and cannot be unset. If you want to be able to unset this in Studio, make sure you remove the <code>readOnly</code> field from the enclosing type in the schema.',
  /** Fallback description shown when the unknown reference preview cannot be loaded */
  'inputs.object.unknown-fields.reference.preview.unavailable':
    'Unable to load preview for reference "{{documentId}}".',
  /** Remove field */
  'inputs.object.unknown-fields.remove-field-button.text': 'Remove field',
  /** Encountered `{{count}}` fields that are not defined in the schema. */
  'inputs.object.unknown-fields.warning.description_one':
    'Encountered a field that is not defined in the schema.',
  'inputs.object.unknown-fields.warning.description_other':
    'Encountered {{count}} fields that are not defined in the schema.',
  /** Detailed description of unknown field warning */
  'inputs.object.unknown-fields.warning.details.description_one':
    'This field is not defined in the schema, which could mean that the field definition has been removed or that someone else has added it to their own local project and have not deployed their changes yet.',
  'inputs.object.unknown-fields.warning.details.description_other':
    'These fields are not defined in the document’s schema, which could mean that the field definitions have been removed or that someone else has added them to their own local project and have not deployed their changes yet.',
  /** Developer info */
  'inputs.object.unknown-fields.warning.details.title': 'Developer info',
  /** Unknown field found */
  'inputs.object.unknown-fields.warning.title_one': 'Unknown field found',
  'inputs.object.unknown-fields.warning.title_other': 'Unknown fields found',
  /** Collapse the editor to save screen space  */
  'inputs.portable-text.action.collapse-editor': 'Collapse editor',
  /** Aria label for action to edit an existing annotation */
  'inputs.portable-text.action.edit-annotation-aria-label': 'Edit annotation',
  /** Expand the editor to give more editing space */
  'inputs.portable-text.action.expand-editor': 'Expand editor',
  /** Label label for action to insert a block of a given type (`{{typeName}}`) */
  'inputs.portable-text.action.insert-block': 'Insert {{typeName}}',
  /** Accessibility label for action to insert a block of a given type (`{{typeName}}`) */
  'inputs.portable-text.action.insert-block-aria-label': 'Insert {{typeName}} (block)',
  /** Label for action to insert an inline object of a given type (`{{typeName}}`) */
  'inputs.portable-text.action.insert-inline-object': 'Insert {{typeName}}',
  /** Accessibility label for action to insert an inline object of a given type (`{{typeName}}`) */
  'inputs.portable-text.action.insert-inline-object-aria-label': 'Insert {{typeName}} (inline)',
  /** Aria label for action to remove an annotation */
  'inputs.portable-text.action.remove-annotation-aria-label': 'Remove annotation',
  /** Label for activate on focus with context of click and not focused */
  'inputs.portable-text.activate-on-focus-message_click': 'Click to activate',
  /** Label for activate on focus with context of click and focused */
  'inputs.portable-text.activate-on-focus-message_click-focused':
    'Click or press space to activate',
  /** Label for activate on focus with context of tap and not focused */
  'inputs.portable-text.activate-on-focus-message_tap': 'Tap to activate',
  /** Aria label for the annotation object */
  'inputs.portable-text.annotation-aria-label': 'Annotation object',
  /** Title for dialog that allows editing an annotation */
  'inputs.portable-text.annotation-editor.title': 'Edit {{schemaType}}',
  /** Title of the default "link" annotation */
  'inputs.portable-text.annotation.link': 'Link',
  /** Aria label for the block object */
  'inputs.portable-text.block.aria-label': 'Block object',
  /** Label for action to edit a block item, in the case where it is editable */
  'inputs.portable-text.block.edit': 'Edit',
  /** Accessibility label for the button that opens the actions menu on blocks */
  'inputs.portable-text.block.open-menu-aria-label': 'Open menu',
  /** Label for action to open a reference, in the case of block-level reference types */
  'inputs.portable-text.block.open-reference': 'Open reference',
  /** Label for action to remove a block item */
  'inputs.portable-text.block.remove': 'Remove',
  /** Label for action to view a block item, in the case where it is read-only and thus cannot be edited */
  'inputs.portable-text.block.view': 'View',
  /** Title of the "code" decorator */
  'inputs.portable-text.decorator.code': 'Code',
  /** Title of the "em" (emphasis) decorator */
  'inputs.portable-text.decorator.emphasis': 'Italic',
  /** Title of the "strike-through" decorator */
  'inputs.portable-text.decorator.strike-through': 'Strike',
  /** Title of the "strong" decorator */
  'inputs.portable-text.decorator.strong': 'Strong',
  /** Title of the "underline" decorator */
  'inputs.portable-text.decorator.underline': 'Underline',
  /** Placeholder text for when the editor is empty */
  'inputs.portable-text.empty-placeholder': 'Empty',
  /** Aria label for the block object */
  'inputs.portable-text.inline-block.aria-label': 'Inline object',
  /** Label for action to edit an inline object item */
  'inputs.portable-text.inline-object.edit': 'Edit object',
  /** Aria label for icon for action to edit an inline object item */
  'inputs.portable-text.inline-object.edit-aria-label': 'Edit object',
  /** Label for action to remove an inline object item */
  'inputs.portable-text.inline-object.remove': 'Remove object',
  /** Aria label for icon for action to remove an inline object item */
  'inputs.portable-text.inline-object.remove-aria-label': 'Remove object',
  /** Disclaimer text shown on invalid Portable Text value, when an action is available to unblock the user, but it is not guaranteed to be safe */
  'inputs.portable-text.invalid-value.action-disclaimer':
    'NOTE: It’s generally safe to perform the action above, but if you are in doubt, get in touch with those responsible for configuring your studio.',
  /** Action presented when the Portable Text field value is invalid, when block with key `{{key}}` has a child with key `{{childKey}}` of type `{{childType}}` which is not allowed by the schema definition */
  'inputs.portable-text.invalid-value.disallowed-child-type.action': 'Remove the object',
  /** Text explaining that the Portable Text field value is invalid, when block with key `{{key}}` has a child with key `{{childKey}}` of type `{{childType}}` which is not allowed by the schema definition */
  'inputs.portable-text.invalid-value.disallowed-child-type.description':
    'Child with key {{childKey}} of block with key <code>{{key}}</code> is of type <code>{{childType}}</code>, which is not allowed by the schema.',
  /** Action presented when the Portable Text field value is invalid, when child with key `{{key}}` has a type (`{{typeName}}`) that is not an allowed block type for this field */
  'inputs.portable-text.invalid-value.disallowed-type.action': 'Remove the block',
  /** Text explaining that the Portable Text field value is invalid, when child with key `{{key}}` has a type (`{{typeName}}`) that is not an allowed block type for this field */
  'inputs.portable-text.invalid-value.disallowed-type.description':
    'Block with key <code>{{key}}</code> is of type <code>{{typeName}}</code>, which is not allowed by the schema.',
  /** Action presented when the Portable Text field value is invalid, when block with key `{{key}}` contains no children */
  'inputs.portable-text.invalid-value.empty-children.action': 'Insert empty text span',
  /** Text explaining that the Portable Text field value is invalid, when block with key `{{key}}` contains no children */
  'inputs.portable-text.invalid-value.empty-children.description':
    'Text block with key <code>{{key}}</code> has no text spans.',
  /** Label for the button to ignore invalid values in the Portable Text editor */
  'inputs.portable-text.invalid-value.ignore-button.text': 'Ignore',
  /** Action presented when the Portable Text field value is invalid, when child with key `{{key}}` has a `_type` property that is set to `block`, but the block type defined in schema has a different name (`{{expectedTypeName}}`) */
  'inputs.portable-text.invalid-value.incorrect-block-type.action':
    'Use type <code>{{expectedTypeName}}</code>',
  /** Text explaining that the Portable Text field value is invalid, when child with key `{{key}}` has a `_type` property that is set to `block`, but the block type defined in schema has a different name (`{{expectedTypeName}}`) */
  'inputs.portable-text.invalid-value.incorrect-block-type.description':
    'Block with key <code>{{key}}</code> has an invalid type name. According to the schema, it should be <code>{{expectedTypeName}}</code>.',
  /** Action presented when the Portable Text field value is invalid, when block with key `{{key}}` has a span with key `{{childKey}}` that has a missing or invalid `text` property */
  'inputs.portable-text.invalid-value.invalid-span-text.action': 'Set empty text value',
  /** Text explaining that the Portable Text field value is invalid, when block with key `{{key}}` has a span with key `{{childKey}}` that has a missing or invalid `text` property */
  'inputs.portable-text.invalid-value.invalid-span-text.description':
    'Span with key {{childKey}} of block with key <code>{{key}}</code> has a missing or invalid <code>text</code> property.',
  /** Action presented when the Portable Text field value is invalid, when child with key `{{key}}` is missing a `_type` property, but seems to be a block of type `{{expectedTypeName}}` */
  'inputs.portable-text.invalid-value.missing-block-type.action':
    'Use type <code>{{expectedTypeName}}</code>',
  /** Text explaining that the Portable Text field value is invalid, when child with key `{{key}}` is missing a `_type` property, but seems to be a block of type `{{expectedTypeName}}` */
  'inputs.portable-text.invalid-value.missing-block-type.description':
    'Block with key <code>{{key}}</code> is missing a type name. According to the schema, it should be <code>{{expectedTypeName}}</code>.',
  /** Action presented when the Portable Text field value is invalid, when block with key `{{key}}` has a child at `{{index}}` which is missing `_key` property */
  'inputs.portable-text.invalid-value.missing-child-key.action': 'Assign random key',
  /** Text explaining that the Portable Text field value is invalid, when block with key `{{key}}` has a child at `{{index}}` which is missing `_key` property */
  'inputs.portable-text.invalid-value.missing-child-key.description':
    'Child at index <code>{{index}}</code> of block with key <code>{{key}}</code> is missing <code>_key</code> property.',
  /** Action presented when the Portable Text field value is invalid, when block with key `{{key}}` has a child with key `{{childKey}}` which is missing a `_type` property */
  'inputs.portable-text.invalid-value.missing-child-type.action': 'Remove the object',
  /** Text explaining that the Portable Text field value is invalid, when block with key `{{key}}` has a child with key `{{childKey}}` which is missing a `_type` property */
  'inputs.portable-text.invalid-value.missing-child-type.description':
    'Child with key {{childKey}} of block with key <code>{{key}}</code> is missing <code>_type</code> property.',
  /** Action presented when the Portable Text field value is invalid, when child at `{{index}}` is missing the required `_key` property */
  'inputs.portable-text.invalid-value.missing-key.action': 'Assign random key',
  /** Text explaining that the Portable Text field value is invalid, when child at `{{index}}` is missing the required `_key` property */
  'inputs.portable-text.invalid-value.missing-key.description':
    'Block at index <code>{{index}}</code> is missing required <code>_key</code> property.',
  /** Action presented when the Portable Text field value is invalid, when child with key `{{key}}` has a missing or invalid `children` property */
  'inputs.portable-text.invalid-value.missing-or-invalid-children.action': 'Remove the block',
  /** Text explaining that the Portable Text field value is invalid, when child with key `{{key}}` has a missing or invalid `children` property */
  'inputs.portable-text.invalid-value.missing-or-invalid-children.description':
    'Text block with key <code>{{key}}</code> has an invalid or missing `children` property.',
  /** Action presented when the Portable Text field value is invalid, when child with key `{{key}}` has a missing or invalid `markDefs` property */
  'inputs.portable-text.invalid-value.missing-or-invalid-markdefs.action': 'Add property',
  /** Text explaining that the Portable Text field value is invalid, when child with key `{{key}}` has a missing or invalid `markDefs` property */
  'inputs.portable-text.invalid-value.missing-or-invalid-markdefs.description':
    'Text block with key <code>{{key}}</code> has an invalid or missing `markDefs` property.',
  /** Action presented when the Portable Text field value is invalid, when child with key `{{key}}` is missing a `_type` property  */
  'inputs.portable-text.invalid-value.missing-type.action': 'Remove the block',
  /** Text explaining that the Portable Text field value is invalid, when child with key `{{key}}` is missing a `_type` property  */
  'inputs.portable-text.invalid-value.missing-type.description':
    'Block with key <code>{{key}}</code> is missing a type name.',
  /** Action presented when the Portable Text field value is invalid, when block with key `{{key}}` contains a non-object child at index `{{index}}` */
  'inputs.portable-text.invalid-value.non-object-child.action': 'Remove the item',
  /** Text explaining that the Portable Text field value is invalid, when block with key `{{key}}` contains a non-object child at index `{{index}}` */
  'inputs.portable-text.invalid-value.non-object-child.description':
    'Child at index <code>{{index}}</code> of block with key <code>{{key}}</code> is not an object.',
  /** Action presented when the Portable Text field value is invalid, when the Portable Text field is not an array, or the array is empty */
  'inputs.portable-text.invalid-value.not-an-array.action': 'Unset the value',
  /** Text explaining that the Portable Text field value is invalid, when the Portable Text field is not an array, or the array is empty */
  'inputs.portable-text.invalid-value.not-an-array.description':
    'Value must be an array of Portable Text blocks, or undefined.',
  /** Action presented when the Portable Text field value is invalid, when child at `{{index}}` is not an object */
  'inputs.portable-text.invalid-value.not-an-object.action': 'Remove item',
  /** Text explaining that the Portable Text field value is invalid, when child at `{{index}}` is not an object */
  'inputs.portable-text.invalid-value.not-an-object.description':
    'Item at <code>{{index}}</code> is not an object,.',
  /** Action presented when the Portable Text field value is invalid, when block with key `{{key}}` contains marks (`{{orphanedMarks}}`) that are not supported by the current schema */
  'inputs.portable-text.invalid-value.orphaned-marks.action': 'Remove disallowed marks',
  /** Text explaining that the Portable Text field value is invalid, when block with key `{{key}}` contains marks (`{{orphanedMarks}}`) that are not supported by the current schema */
  'inputs.portable-text.invalid-value.orphaned-marks.description':
    'Text block with key <code>{{key}}</code> contains marks <code>({{orphanedMarks, list}})</code> that are not allowed by the schema.',
  /** Title for the alert indicating that the Portable Text field has an invalid value */
  'inputs.portable-text.invalid-value.title': 'Invalid Portable Text value',
  /** Title of "bulleted" list type */
  'inputs.portable-text.list-type.bullet': 'Bulleted list',
  /** Title of numbered list type */
  'inputs.portable-text.list-type.number': 'Numbered list',
  /** Title of the "h1" block style */
  'inputs.portable-text.style.h1': 'Heading 1',
  /** Title of the "h2" block style */
  'inputs.portable-text.style.h2': 'Heading 2',
  /** Title of the "h3" block style */
  'inputs.portable-text.style.h3': 'Heading 3',
  /** Title of the "h4" block style */
  'inputs.portable-text.style.h4': 'Heading 4',
  /** Title of the "h5" block style */
  'inputs.portable-text.style.h5': 'Heading 5',
  /** Title of the "h6" block style */
  'inputs.portable-text.style.h6': 'Heading 6',
  /** Title shown when multiple blocks of varying styles is selected */
  'inputs.portable-text.style.multiple': 'Multiple',
  /** Title of fallback when no style is given for a block */
  'inputs.portable-text.style.none': 'No style',
  /** Title of the "normal" block style */
  'inputs.portable-text.style.normal': 'Normal',
  /** Title of the "quote" block style */
  'inputs.portable-text.style.quote': 'Quote',
  /** Tooltip on text whose annotation type is not defined in the schema */
  'inputs.portable-text.unknown-value.annotation': 'Annotation not defined in the schema: {{name}}',
  /** Tooltip on a block whose list type is not defined in the schema */
  'inputs.portable-text.unknown-value.list-item': 'List type not defined in the schema: {{name}}',
  /** Tooltip on text carrying a mark that is not defined in the schema */
  'inputs.portable-text.unknown-value.mark': 'Mark not defined in the schema: {{name}}',
  /** Tooltip on a block whose style is not defined in the schema */
  'inputs.portable-text.unknown-value.style': 'Style not defined in the schema: {{name}}',
  /** Label for the table lane that appends a column */
  'inputs.portable-text.table.add-column': 'Add column at end',
  /** Label for the table lane that appends a row */
  'inputs.portable-text.table.add-row': 'Add row at end',
  /** Aria label for a table column's drag/select handle */
  'inputs.portable-text.table.column-handle': 'Column handle',
  /** Label for the trash chip that deletes the selected column */
  'inputs.portable-text.table.delete-column': 'Delete column',
  /** Label for the trash chip that deletes the selected row */
  'inputs.portable-text.table.delete-row': 'Delete row',
  /** Label for the table menu item that deletes the table */
  'inputs.portable-text.table.delete-table': 'Delete table',
  /** Label for the table menu's header row toggle */
  'inputs.portable-text.table.header-row': 'Header row',
  /** Aria label for the dots that insert a row or column at a boundary */
  'inputs.portable-text.table.insert-here': 'Insert here',
  /** Aria label for the table menu button */
  'inputs.portable-text.table.menu-aria-label': 'Table options',
  /** Aria label for a table row's drag/select handle */
  'inputs.portable-text.table.row-handle': 'Row handle',
  /** Label for the table menu item that selects the whole table */
  'inputs.portable-text.table.select-table': 'Select table',
  /** Label for action to clear the current value of the reference field */
  'inputs.reference.action.clear': 'Clear',
  /** Label for action to copy the current item (used within arrays) */
  'inputs.reference.action.copy': 'Copy',
  /** Label for action to create a new document from the reference input */
  'inputs.reference.action.create-new-document': 'Create',
  /** Label for action to create a new document from the reference input, when there are multiple templates or document types to choose from */
  'inputs.reference.action.create-new-document-select': 'Create…',
  /** Label for action to duplicate the current item to a new item (used within arrays) */
  'inputs.reference.action.duplicate': 'Duplicate',
  /** Label for action that opens the referenced document in a new tab */
  'inputs.reference.action.open-in-new-tab': 'Open in new tab',
  /** Label for action to remove the reference from an array */
  'inputs.reference.action.remove': 'Remove',
  /** Label for action to replace the current value of the field */
  'inputs.reference.action.replace': 'Replace',
  /** Label for action to cancel a previously initiated replace action  */
  'inputs.reference.action.replace-cancel': 'Cancel replace',
  /** The cross-dataset reference field currently has a reference, but the feature has been disabled since it was created. This explains what can/cannot be done in its current state. */
  'inputs.reference.cross-dataset.feature-disabled-actions':
    "You can still clear this field's existing reference, but it cannot be changed to a different document as long as the feature is disabled.",
  /** A cross-dataset reference field exists but the feature has been disabled. A <DocumentationLink> component is available. */
  'inputs.reference.cross-dataset.feature-disabled-description':
    'This feature has been disabled. Read how to enable it in <DocumentationLink>the documentation</DocumentationLink>.',
  /** Title for a warning telling the user that the current project does not have the "cross dataset references" feature */
  'inputs.reference.cross-dataset.feature-unavailable-title':
    'Unavailable feature: Cross dataset reference',
  /** The cross-dataset reference points to a document with an invalid type  */
  'inputs.reference.cross-dataset.invalid-type':
    'The referenced document is of invalid type ({{typeName}}) <JsonValue/>',
  /** The referenced document will open in a new tab (due to external studio) */
  'inputs.reference.document-opens-in-new-tab': 'This document opens in a new tab',
  /** Error title for when the document is unavailable (for any possible reason) */
  'inputs.reference.error.document-unavailable-title': 'Document unavailable',
  /** Error title for when the referenced document failed to be loaded */
  'inputs.reference.error.failed-to-load-document-title': 'Failed to load referenced document',
  /** Error title for when the reference search returned a document that is not an allowed type for the field */
  'inputs.reference.error.invalid-search-result-type-title':
    'Search returned a type that\'s not valid for this reference: "{{returnedType}}"',
  /** Error description for when the document referenced is not one of the types declared as allowed target types in schema */
  'inputs.reference.error.invalid-type-description':
    'Referenced document (<code>{{documentId}}</code>) is of type <code>{{actualType}}</code>. According to the schema, referenced documents can only be of type <AllowedTypes/>.',
  /** Error title for when the document referenced is not one of the types declared as allowed target types in schema */
  'inputs.reference.error.invalid-type-title': 'Document of invalid type',
  /** Error description for when the user does not have permissions to read the referenced document */
  'inputs.reference.error.missing-read-permissions-description':
    'The referenced document could not be accessed due to insufficient permissions',
  /** Error title for when the user does not have permissions to read the referenced document */
  'inputs.reference.error.missing-read-permissions-title': 'Insufficient permissions',
  /** Error description for when the current reference value points to a document that does not exist (on weak references) */
  'inputs.reference.error.nonexistent-document-description':
    'The referenced document does not exist (ID: <code>{{documentId}}</code>). You can either remove the reference or replace it with another document.',
  /** Error title for when the current reference value points to a document that does not exist (on weak references) */
  'inputs.reference.error.nonexistent-document-title': 'Not found',
  /** Label for button that clears the reference when it points to a document that does not exist (on weak references) */
  'inputs.reference.error.nonexistent-document.clear-button-label': 'Clear',
  /** Error title for when the search for a reference failed. Note that the message sent by the backend may not be localized. */
  'inputs.reference.error.search-failed-title': 'Reference search failed',
  /** Label for when the GDR points to an invalid type  */
  'inputs.reference.global.invalid-type':
    'The referenced document is of invalid type ({{typeName}})',
  /** Alternative text for the image shown in cross-dataset reference input */
  'inputs.reference.image-preview-alt-text': 'Image preview of referenced document',
  /** Description for alert shown when a reference in a live-edit document is marked as being weak, the referenced document exists, AND the reference is supposed to be have been strengthened on publish */
  'inputs.reference.incomplete-reference.finalize-action-description':
    '<strong>{{referencedDocument}}</strong> is published and this reference should now be finalized.',
  /** Title for alert shown when a reference in a live-edit document is marked as being weak, the referenced document exists, AND the reference is supposed to be have been strengthened on publish */
  'inputs.reference.incomplete-reference.finalize-action-title': 'Finalize reference',
  /** Description for alert shown when a reference in a live-edit document points to a document that exists and has been published, but the reference is still marked as weak */
  'inputs.reference.incomplete-reference.strengthen-action-description':
    '<strong>{{referencedDocument}}</strong> is published and this reference should now be converted to a strong reference.',
  /** Title for alert shown when a reference in a live-edit document points to a document that exists and has been published, but the reference is still marked as weak */
  'inputs.reference.incomplete-reference.strengthen-action-title': 'Convert to strong reference',
  /** Label for button that triggers the action that strengthen a reference */
  'inputs.reference.incomplete-reference.strengthen-button-label': 'Convert to strong reference',
  /** Label for button that triggers a retry attempt for reference metadata  */
  'inputs.reference.metadata-error.retry-button-label': 'Retry',
  /** Title for alert shown when reference metadata fails to be loaded */
  'inputs.reference.metadata-error.title': 'Unable to load reference metadata',
  /** Message shown when no documents were found that matched the given search string */
  'inputs.reference.no-results-for-query': 'No results for <strong>“{{searchTerm}}”</strong>',
  /** Text for tooltip showing when a document was edited, using relative time (eg "how long ago was it edited?") */
  'inputs.reference.preview.edited-at-time': 'Edited <RelativeTime/>',
  /** Accessibility label for icon indicating that document does _not_ have any unpublished changes */
  'inputs.reference.preview.has-no-unpublished-changes-aria-label': 'No unpublished edits',
  /** Accessibility label for icon indicating that document has unpublished changes */
  'inputs.reference.preview.has-unpublished-changes-aria-label': 'Edited',
  /** Accessibility label for icon indicating that document does _not_ have a published version */
  'inputs.reference.preview.is-not-published-aria-label': 'Not published',
  /** Accessibility label for icon indicating that document has a published version */
  'inputs.reference.preview.is-published-aria-label': 'Published',
  /** Text for tooltip indicating that a document has no unpublished edits */
  'inputs.reference.preview.no-unpublished-edits': 'No unpublished edits',
  /** Text for tooltip indicating that a document has not yet been published */
  'inputs.reference.preview.not-published': 'Not published',
  /** Text for tooltip showing when a document was published, using relative time (eg "how long ago was it published?") */
  'inputs.reference.preview.published-at-time': 'Published <RelativeTime/>',
  /** The referenced document no longer exist and might have been deleted (for weak references) */
  'inputs.reference.referenced-document-does-not-exist':
    'The referenced document no longer exist and might have been deleted (document ID: <code>{{documentId}}</code>).',
  /** The referenced document could not be displayed to the user because of insufficient permissions */
  'inputs.reference.referenced-document-insufficient-permissions':
    'The referenced document could not be accessed due to insufficient permissions',
  /** Label for when the reference input is resolving the initial value for an item */
  'inputs.reference.resolving-initial-value': 'Resolving initial value…',
  /** Placeholder shown in a reference input with no current value */
  'inputs.reference.search-placeholder': 'Type to search',
  /** Explanation of the consequences of leaving the reference as strong instead of weak */
  'inputs.reference.strength-mismatch.is-strong-consquences':
    'It will not be possible to delete the reference document without first removing this reference or converting it to weak.',
  /** Description for alert shown when a reference is supposed to be weak, but the actual value is strong */
  'inputs.reference.strength-mismatch.is-strong-description':
    'This reference is <em>strong</em>, but according to the current schema it should be <em>weak</em>.',
  /** Explanation of the consequences of leaving the reference as weak instead of strong */
  'inputs.reference.strength-mismatch.is-weak-consquences':
    'This makes it possible to delete the referenced document without first deleting this reference, leaving this field referencing a nonexisting document.',
  /** Description for alert shown when a reference is supposed to be strong, but the actual value is weak */
  'inputs.reference.strength-mismatch.is-weak-description':
    'This reference is <em>weak</em>, but according to the current schema it should be <em>strong</em>.',
  /** Label for button that triggers the action that strengthens a reference on strength mismatch */
  'inputs.reference.strength-mismatch.strengthen-button-label': 'Convert to strong reference',
  /** Title for alert shown when a reference is supposed to be weak/strong, but the actual value is the opposite of what it is supposed to be */
  'inputs.reference.strength-mismatch.title': 'Reference strength mismatch',
  /** Label for button that triggers the action that weakens a reference on strength mismatch */
  'inputs.reference.strength-mismatch.weaken-button-label': 'Convert to weak reference',
  /** Label for action to clear the current value of the select field */
  'inputs.select.action.clear': 'Clear',
  /** Action message for generating the slug */
  'inputs.slug.action.generate': 'Generate',
  /** Loading message for when the input is actively generating a slug */
  'inputs.slug.action.generating': 'Generating…',
  /** Error message for when the source to generate a slug from is missing */
  'inputs.slug.error.missing-source':
    'Source is missing. Check source on type {{schemaType}} in schema',
  /** Placeholder for an empty tag input */
  'inputs.tags.placeholder': 'Enter tag and press ENTER…',
  /** Placeholder for an empty tag input on touch devices */
  'inputs.tags.placeholder_touch': 'Enter tag…',
  /** Convert to `{{targetType}}` */
  'inputs.untyped-value.convert-button.text': 'Convert to {{targetType}}',
  /** Encountered an object value without a <code>_type</code> property. */
  'inputs.untyped-value.description':
    'Encountered an object value without a <code>_type</code> property.',
  /** Either remove the <code>name</code> property of the object declaration, or set <code>_type</code> property on items. */
  'inputs.untyped-value.details.description':
    'Either remove the <code>name</code> property of the object declaration, or set <code>_type</code> property on items.',
  /** Current value (<code>object</code>): */
  'inputs.untyped-value.details.json-dump-prefix': 'Current value (<code>object</code>):',
  /** The following types are valid here according to schema: */
  'inputs.untyped-value.details.multi-type-description':
    'The following types are valid here according to schema:',
  /** Developer info */
  'inputs.untyped-value.details.title': 'Developer info',
  /** Property value missing <code>_type</code> */
  'inputs.untyped-value.title': 'Property value missing <code>_type</code>',
  /** Unset value */
  'inputs.untyped-value.unset-item-button.text': 'Unset value',
  /** Select video */
  'inputs.video.select-dialog.title': 'Select video for "{{targetTitle}}"',
  /** The fallback explanation if no context is provided */
  'insufficient-permissions-message.not-authorized-explanation':
    'You do not have permission to access this feature.',
  /** The explanation when unable to create any document at all */
  'insufficient-permissions-message.not-authorized-explanation_create-any-document':
    'You do not have permission to create a document.',
  /** The explanation when unable to create a particular document */
  'insufficient-permissions-message.not-authorized-explanation_create-document':
    'You do not have permission to create this document.',
  /** The explanation when unable to create a particular type of document */
  'insufficient-permissions-message.not-authorized-explanation_create-document-type':
    'You do not have permission to create this kind of document.',
  /** The explanation when unable to create a new reference in a document */
  'insufficient-permissions-message.not-authorized-explanation_create-new-reference':
    'You do not have permission to create a new reference.',

  /** The explanation when unable to delete a particular document */
  'insufficient-permissions-message.not-authorized-explanation_delete-document':
    'You do not have permission to delete this document.',
  /** The explanation when unable to delete a schedule on scheduled publishing */
  'insufficient-permissions-message.not-authorized-explanation_delete-schedules':
    'You do not have permission to delete schedules.',

  /** The explanation when unable to discard changes in a particular document */
  'insufficient-permissions-message.not-authorized-explanation_discard-changes':
    'You do not have permission to discard changes in this document.',
  /** The explanation when unable to duplicate a particular document */
  'insufficient-permissions-message.not-authorized-explanation_duplicate-document':
    'You do not have permission to duplicate this document.',
  /** The explanation when unable to edit a schedule on scheduled publishing */
  'insufficient-permissions-message.not-authorized-explanation_edit-schedules':
    'You do not have permission to edit schedules.',

  /** The explanation when unable to execute a schedule on scheduled publishing */
  'insufficient-permissions-message.not-authorized-explanation_execute-schedules':
    'You do not have permission to execute schedules.',
  /** The explanation when unable to publish a particular document */
  'insufficient-permissions-message.not-authorized-explanation_publish-document':
    'You do not have permission to publish this document.',
  /** The explanation when unable to unpublish a particular document */
  'insufficient-permissions-message.not-authorized-explanation_unpublish-document':
    'You do not have permission to unpublish this document.',
  /** Appears after the not-authorized message. Lists the current roles. */
  'insufficient-permissions-message.roles': 'Your roles: <Roles/>',
  /** The title for the insufficient permissions message component */
  'insufficient-permissions-message.title': 'Insufficient permissions',

  /** Body of the logged-out banner shown above the login form for an unknown reason */
  'login.logged-out.generic': 'Your session is no longer valid. Please sign in again.',
  /** Body of the logged-out banner shown above the login form when the session expired */
  'login.logged-out.session-expired': 'Your session expired. Please sign in again.',
  /** Title of the banner shown above the login form after the studio logs the user out */
  'login.logged-out.title': "You've been logged out",
  /** Shown above the authorization server's reason when it refused the sign-in */
  'login.oauth.authorization-failed': "Couldn't sign in",
  /** Reference below the reason the sign-in was refused, with the OAuth error code the authorization server returned (eg `invalid_target`) */
  'login.oauth.error-code': 'Error code: {{code}}',
  /** Shown in place of the authorization server's reason when it refused to sign in to the workspace's project (`invalid_target`) */
  'login.oauth.invalid-target-hint':
    "This account doesn't have access to this project, or the project doesn't allow signing in through this Studio. Sign in with another account, or contact your project admin.",
  /** Button on the login screen of a Studio that signs in with OAuth */
  'login.oauth.sign-in': 'Sign in with Sanity',
  /** Shown above the reason when the Studio could not start signing in with OAuth */
  'login.oauth.sign-in-failed': "Couldn't start signing in",
  /** Heading on the login screen of a Studio that signs in with OAuth */
  'login.oauth.title': 'Sign in to continue',

  /** Unexpected error: `{{error}}` */
  'member-field-error.unexpected-error': 'Unexpected error: {{error}}',

  /** Message shown in the releases and variants menus when the filter matches nothing. `{{filter}}` is the query. */
  'navbar.filter.no-matches': 'Nothing matches "{{filter}}"',
  /** Default option label when no variant is selected. */
  'navbar.variant.default': 'Default',
  /** View all option label for the menu item dropdown in the variants selection menu. */
  'navbar.variant.menu.view-all': 'View all variant definitions',
  /** Link at the foot of the navbar releases menu to the Variants tool, while the navbar has no variants menu */
  'navbar.variant.menu.view-variant-definitions': 'View variant definitions',
  /** Item at the foot of the navbar releases menu that creates a variant definition, while the navbar has no variants menu */
  'navbar.variant.menu.new-variant-definition': 'New variant definition',
  /** Tooltip for the link that opens an audience's page from the variants selection menu. */
  'navbar.variant.menu.view-variant': 'View audience',
  /** Accessible label for the link that opens an audience's page from the variants selection menu. */
  'navbar.variant.menu.view-variant-aria-label': 'View audience {{title}}',
  /** New audience option label for the menu item dropdown in the variants selection menu. */
  'navbar.variant.menu.new-audience': 'New audience',
  /** Placeholder for the variant filter input in the dropdown. */
  'navbar.variant.filter-placeholder': 'Search variant definitions…',

  /** Text shown in warning when browser is using HTTP1 to communicate with the Sanity API */
  'network-check.slow-protocol-warning.description':
    'Your browser is using an outdated HTTP protocol to communicate with Sanity. This may result in substantially degraded performance.',
  /** Text for link that takes the user to the Sanity documentation to learn more about the HTTP1 issue */
  'network-check.slow-protocol-warning.learn-more-button.text': 'Learn more',
  /** Tooltip for the link that takes the user to the Sanity documentation about the HTTP1 issue */
  'network-check.slow-protocol-warning.learn-more-button.tooltip':
    'Opens the Sanity documentation in a new tab',
  /** Text for link that takes the user to the Sanity documentation to learn more about the HTTP1 issue */
  'network-check.slow-protocol-warning.snooze-button.text': "Don't show again for this session",
  /** Title text for the warning dialog when browser is using HTTP1 to communicate with the Sanity API */
  'network-check.slow-protocol-warning.title': "You've got your brakes on",

  /** Button label for "Create new document" button */
  'new-document.button': 'Create',
  /**
   * Tooltip message displayed when hovering/activating the "Create new document" action,
   * when there are templates/types available for creation
   */
  'new-document.create-new-document-label': 'New document…',
  /** Placeholder for the "filter" input within the new document menu */
  'new-document.filter-placeholder': 'Search document types',
  /** Loading indicator text within the new document menu */
  'new-document.loading': 'Loading…',
  /** Accessibility label for the list displaying options in the new document menu */
  'new-document.new-document-aria-label': 'New document',
  /** Message for when there are no document type options in the new document menu */
  'new-document.no-document-types-found': 'No document types found',
  /**
   * Tooltip message displayed when hovering/activating the "Create new document" action,
   * when there are no templates/types to create from
   */
  'new-document.no-document-types-label': 'No document types',
  /** Message for when no results are found for a specific search query in the new document menu */
  'new-document.no-results': 'No results for <strong>{{searchQuery}}</strong>',
  /** Aria label for the button that opens the "Create new document" popover/dialog */
  'new-document.open-dialog-aria-label': 'Create new document',
  /** Title for "Create new document" dialog */
  'new-document.title': 'Create new document',
  /** @deprecated Label for button that will make the browser reload when users' studio version is out-of-date */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  'package-version.new-package-available.reload-button': 'Push to reload',
  /** @deprecated Title of the alert for studio users when packages in their studio are out-of-date */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  'package-version.new-package-available.title': 'Sanity Studio is ready to update!',
  /** Label for action to invite members to the current studio project */
  'presence.action.manage-members': 'Invite members',
  /** Accessibility label for presence menu button */
  'presence.aria-label': 'Global presence',
  /** Message description for when no one else is currently present */
  'presence.no-one-else-description': 'Invite people to the project to see their online status.',
  /** Message title for when no one else is currently present */
  'presence.no-one-else-title': 'No one else is here',
  /** Message for when a user is not in a document (displayed in the global presence menu) */
  'presence.not-in-a-document': 'Not in a document',
  /** Tooltip content text for presence menu button */
  'presence.tooltip-content': 'Who is here',
  /** Tooltip text for document previews when one user is editing the document in a release */
  'presence.tooltip.one':
    '{{displayName}} is editing this document in the "{{releaseTitle}}" release right now',
  /** Tooltip text for document previews when one user is editing a published or draft document */
  'presence.tooltip.one-without-release': '{{displayName}} is editing this document right now',
  /** Tooltip text for document previews when multiple users are editing the document */
  'presence.tooltip.other': '{{count}} people are editing this document right now',
  /** Release title used in the document preview presence tooltip when the release has no title */
  'presence.tooltip.untitled-release': 'Untitled',

  /** Accessible name and tooltip for the button that clears the selected global perspective */
  'perspective.action.clear': 'Clear selection',

  /** Fallback title shown when a preview does not provide a title */
  'preview.default.title-fallback': 'Untitled',
  /** Fallback preview value for types that have "no value" (eg null, undefined) */
  'preview.fallback.no-value': '(no value)',
  /** Alternative text for image being shown while image is being uploaded, in previews */
  'preview.image.file-is-being-uploaded.alt-text': 'The image currently being uploaded',

  /** Compact relative time in the past, in days, eg "3 days ago" (singular) */
  'relative-time.compact.days-ago_one': '{{count}} day ago',
  /** Compact relative time in the past, in days, eg "3 days ago" (plural) */
  'relative-time.compact.days-ago_other': '{{count}} days ago',
  /** Compact relative time in the past, in hours, eg "3 hr ago" */
  'relative-time.compact.hours-ago': '{{count}} hr ago',
  /** Compact relative time in the past, in minutes, eg "5 min ago" */
  'relative-time.compact.minutes-ago': '{{count}} min ago',
  /** Compact relative time in the past, in months, eg "2 mo ago" */
  'relative-time.compact.months-ago': '{{count}} mo ago',
  /** Compact relative time in the past, in weeks, eg "2 wk ago" */
  'relative-time.compact.weeks-ago': '{{count}} wk ago',
  /** Compact relative time in the past, in years, eg "1 yr ago" */
  'relative-time.compact.years-ago': '{{count}} yr ago',
  /* Relative time, just now */
  'relative-time.just-now': 'just now',

  /** Action message to add document to new release */
  'release.action.add-to-new-release': 'Add to release',
  /** Action message to add document to release */
  'release.action.add-to-release': 'Add to {{title}}',
  /** Tooltip message for document that is already added to release */
  'release.action.already-exists-in-release': 'Document already exists in release',
  /** Action message for when document is already in release  */
  'release.action.already-in-release': 'Already in release {{title}}',
  /** Action message for when you click to view all versions you can copy the current document to */
  'release.action.copy-to': 'Copy version to',
  /** Action message for creating new releases */
  'release.action.create-new': 'New release',
  /** Description for toast when version creation failed */
  'release.action.create-version.failure': 'Failed to create version',
  /** Action message for deleting a scheduled publish */
  'release.action.delete-schedule': 'Delete schedule',
  /** Action message for when document is already in release  */
  'release.action.discard-version': 'Discard version',
  /** Description for toast when version discarding failed */
  'release.action.discard-version.failure': 'Failed to discard version',
  /** Tooltip/label for the action that opens the release edit dialog on the detail page */
  'release.action.edit-details': 'Edit details',
  /** Action message for editing the schedule of a scheduled publish */
  'release.action.edit-schedule': 'Edit schedule',
  /** Action message for when a new release is created off an existing version, draft or published document */
  'release.action.new-release': 'New release',
  /** Explanation provided when releases can't be created because the workspace release limit has been reached */
  'release.action.new-release.limit-reached': 'This workspace is limited to {{count}} release',
  'release.action.new-release.limit-reached_other':
    'This workspace is limited to {{count}} releases',
  /** Action message for pausing a scheduled draft so it can be edited */
  'release.action.pause-to-edit': 'Pause to edit',
  /** Tooltip message for not having permissions for creating new releases */
  'release.action.permission.error': 'You do not have permission to perform this action',
  /** Action message for running a scheduled draft immediately */
  'release.action.publish-now': 'Publish now',
  /** Error message description for when a version is reverted from being unpublished */
  'release.action.revert-unpublish-version.failure.description':
    'Please try again or check your connection. The document is still going to be unpublished upon release.',
  /** Error message title for when a version is reverted from being unpublished */
  'release.action.revert-unpublish-version.failure.title':
    'Failed to revert from setting to unpublish on release.',
  /** Action message description for when a version is reverted from being unpublished */
  'release.action.revert-unpublish-version.success.description': 'You can now edit this version.',
  /** Action message title for when a version is reverted from being unpublished */
  'release.action.revert-unpublish-version.success.title':
    'Successfully reverted from setting to unpublish on release.',
  /** Action message for scheduling a paused draft */
  'release.action.schedule-publish': 'Schedule publish',
  /** Error message for when a version is set to be unpublished */
  'release.action.unpublish-version.failure': 'Failed to set version to be unpublished on release',
  /** Action message for when a version is set to be unpublished successfully */
  'release.action.unpublish-version.success':
    'Successfully set <strong>{{title}}</strong> to be unpublished on release',
  /** Action message for when the view release is pressed */
  'release.action.view-release': 'View release',
  /** Action message for when the view scheduled drafts is pressed */
  'release.action.view-scheduled-drafts': 'View scheduled drafts',
  /** Label for banner when release is scheduled */
  'release.banner.scheduled-for-publishing-on': 'Scheduled to be published on {{date}}',

  /** Label for button to show other variants in the document perspective list */
  'release.chip.button.other-variants_one': '+{{count}} variant',
  /** Label for button to show other variants in the document perspective list */
  'release.chip.button.other-variants_other': '+{{count}} variants',

  /** Label for button to show other versions in the document perspective list*/
  'release.chip.button.other-versions_one': '+{{count}} version',
  /** Label for button to show other versions in the document perspective list */
  'release.chip.button.other-versions_other': '+{{count}} versions',
  /** Label for Draft chip in document header */
  'release.chip.draft': 'Draft',
  /** Label for Draft chip in global header */
  'release.chip.global.drafts': 'Drafts',
  /** Label for Published chip in document header */
  'release.chip.published': 'Published',
  /** Label for tooltip in chip when document is in an archived release */
  'release.chip.tooltip.archived': 'This release is archived and cannot be edited.',
  /** Label for tooltip in chip with the created date */
  'release.chip.tooltip.created-date': 'Created {{date}}',
  /** Label for tooltip in draft chip when it's a live edit document */
  'release.chip.tooltip.draft-disabled.live-edit':
    'This document is in live edit mode, drafts are disabled',
  /** Label for tooltip in chip with the lasted edited date */
  'release.chip.tooltip.edited-date': 'Edited {{date}}',
  /** Label for tooltip in chip when document is intended for a future release that hasn't been scheduled */
  'release.chip.tooltip.intended-for-date': 'Intended for {{date}}',
  /** Label for tooltip in chip when there is no recent draft edits */
  'release.chip.tooltip.no-edits': 'No edits',
  /** Label for tooltip in chip when document isn't published */
  'release.chip.tooltip.not-published': 'Not published',
  'release.chip.tooltip.other-variants_one': 'One variant',
  'release.chip.tooltip.other-variants_other': '{{count}} variants',

  'release.chip.tooltip.other-versions_one': 'One additional version outside of releases',
  'release.chip.tooltip.other-versions_other': '{{count}} additional versions outside of releases',
  /** Label for tooltip in chip with the published date */
  'release.chip.tooltip.published-date': 'Published {{date}}',
  /** Label for tooltip in chip when document is in a release that has been scheduled */
  'release.chip.tooltip.scheduled-for-date': 'Scheduled for {{date}}',
  /** Label for tooltip in scheduled chip without a known date */
  'release.chip.tooltip.unknown-date': 'Unknown date',
  /** Label for tooltip on deleted release */
  'release.deleted-tooltip': 'This release has been deleted',
  /** Title for copying version to a new release dialog */
  'release.dialog.copy-to-release.title': 'Copy version to new release',
  /** Title for action create a release */
  'release.dialog.create.confirm': 'Create release',
  /** Title for creating releases dialog */
  'release.dialog.create.title': 'New release',
  /** Label for the save action in the edit release dialog */
  'release.dialog.edit.confirm': 'Save',
  /** Field label for the release description in the edit release dialog */
  'release.dialog.edit.description-label': 'Description',
  /** Title for the edit release dialog */
  'release.dialog.edit.title': 'Edit release',
  /** Field label for the release title in the edit release dialog */
  'release.dialog.edit.title-label': 'Title',
  /** Body text when deleting scheduled draft and draft is already up to date */
  'release.dialog.delete-schedule-draft.body-already-current':
    'Delete this scheduled draft? Your draft is already up to date.',
  /** Body text when deleting scheduled draft and changes will be saved to draft */
  'release.dialog.delete-schedule-draft.body-will-save-to-draft':
    'Delete this scheduled draft? Your changes will be saved to draft.',
  /** Body text when deleting scheduled draft with checkbox shown for user choice */
  'release.dialog.delete-schedule-draft.body-with-choice': 'Delete this scheduled draft?',
  /** Confirm button text for deleting a scheduled draft */
  'release.dialog.delete-schedule-draft.confirm': 'Yes, delete schedule',
  /** Checkbox label for copying scheduled draft to draft before deletion */
  'release.dialog.delete-schedule-draft.copy-checkbox':
    'Keep my scheduled changes by copying them to draft (recommended)',
  /** Explanation text shown when scheduled draft has different changes than current draft */
  'release.dialog.delete-schedule-draft.different-changes-explanation':
    'Your scheduled draft has different changes than your current draft.',
  /** Header for the dialog confirming deletion of a scheduled draft */
  'release.dialog.delete-schedule-draft.header': 'Delete scheduled draft',
  /** Explanation text shown when the current draft could not be read */
  'release.dialog.delete-schedule-draft.unresolved-draft-explanation':
    'Your current draft could not be loaded. Copying your scheduled changes will overwrite it.',
  /** Explanation text shown when the scheduled draft could not be read */
  'release.dialog.delete-schedule-draft.unresolved-scheduled-draft-explanation':
    'Your scheduled draft could not be loaded. Copying it could overwrite your draft with the wrong content.',
  /** Body text for change schedule dialog */
  'release.dialog.edit-schedule.body': 'Select a new date and time for the scheduled publish.',
  /** Confirm button text for change schedule dialog */
  'release.dialog.edit-schedule.confirm': 'Update schedule',
  /** Header for change schedule dialog */
  'release.dialog.edit-schedule.header': 'Change schedule',
  /** Body text for the dialog confirming running a scheduled draft immediately */
  'release.dialog.publish-scheduled-draft.body':
    'Are you sure you want to publish this scheduled draft immediately?',
  /** Confirm button text for running a scheduled draft immediately */
  'release.dialog.publish-scheduled-draft.confirm': 'Yes, run now',
  /** Header for the dialog confirming running a scheduled draft immediately */
  'release.dialog.publish-scheduled-draft.header': 'Publish draft now',
  /** Label for description in tooltip to explain release types */
  'release.dialog.tooltip.description':
    "This is only for planning, previews and hints about whether documents conflict. Setting a time here will not schedule your release. You'll still need to run or schedule the release once all documents are ready.",
  /** Label for noting that a release time is not final */
  'release.dialog.tooltip.note': 'You can always change it later.',
  /** Title for tooltip to explain release time */
  'release.dialog.tooltip.title': 'Approximate time of release',
  /** The placeholder text when the release doesn't have a description */
  'release.form.placeholder-describe-release': 'Describe the release…',
  /** Tooltip for button to hide release visibility */
  'release.layer.hide': 'Hide release',
  /** Label for the release menu */
  'release.menu.label': 'Release menu',
  /** Menu item label for scheduled drafts */
  /** Heading of the releases section in the navbar releases menu (variants beta), above the release types */
  'release.menu.section-releases': 'Releases',
  'release.menu.scheduled-drafts': 'View Scheduled Drafts',
  /** Menu item label for scheduled drafts, in the releases menu of a studio with the variants beta */
  'release.menu.scheduled-drafts-variants': 'View scheduled drafts',
  /** Tooltip for the release menu */
  'release.menu.tooltip': 'Actions',
  /** Menu item label for viewing content releases */
  'release.menu.view-releases': 'View Content Releases',
  /** Menu item label for viewing content releases, in the releases menu of a studio with the variants beta */
  'release.menu.view-releases-variants': 'View content releases',
  /** Label above a release's title in the navbar perspective chip's tooltip */
  'release.navbar.chip-label.release': 'Release',
  /** Label above "Drafts" or "Published" in the navbar perspective chip's tooltip */
  'release.navbar.chip-label.version': 'Version',
  /** Label for draft perspective in navbar */
  'release.navbar.drafts': 'Drafts',
  /** Placeholder for the releases perspective filter. */
  'release.navbar.filter-placeholder': 'Find a version or release',
  /** Placeholder for the perspective filter in a studio with content releases off, where the menu lists no releases. */
  'release.navbar.filter-placeholder-no-releases': 'Search versions…',
  /** Placeholder for the releases perspective filter in a studio with the variants beta. */
  'release.navbar.filter-placeholder-variants': 'Search versions and releases…',
  /** Accessible name for the chevron that opens the releases menu */
  'release.navbar.open-releases': 'Open releases',
  /** Label for published releases in navbar */
  'release.navbar.published': 'Published',
  /** Tooltip for releases navigation in navbar */
  'release.navbar.tooltip': 'View scheduling',
  /** Accessible label for the link that opens a release's page from the global perspective menu */
  'release.navbar.view-release-aria-label': 'View release {{title}}',
  /** The placeholder text when the release doesn't have a title */
  'release.placeholder-untitled-release': 'Untitled release',
  /** Description for warning that the published schedule time is in the past */
  'release.schedule-dialog.publish-date-in-past-warning': 'Schedule for a future time and date.',
  /** Label for date picker when scheduling a release */
  'release.schedule-dialog.select-publish-date-label': 'Publish on',
  /** The toast description that will be shown when the user has a release perspective which is now archived */
  'release.toast.archived-release.description': 'This release has been unpinned',
  /** The toast title shown when a link selects a release in a studio with content releases off. `{{name}}` is the release id from the link */
  'release.toast.releases-off-perspective.title':
    'Releases are off in this studio, so this link opens without its release',
  /** The toast title that will be shown when the user has a release perspective which is now archived */
  'release.toast.archived-release.title': "The '{{title}}' release was archived",
  /** The toast title that will be shown the creating a release fails */
  'release.toast.create-release-error.title': 'Failed to create release',
  /** The toast title shown when saving edits to a release's details fails */
  'release.toast.edit-release-error.title': 'Failed to save release details',
  /** Error toast for deleting a scheduled draft */
  'release.toast.delete-schedule-draft.error':
    'Failed to delete the scheduled draft document <strong>{{title}}</strong>: {{error}}',
  /** Success toast for deleting a scheduled draft */
  'release.toast.delete-schedule-draft.success':
    'The scheduled draft document <strong>{{title}}</strong> has been deleted.',
  /** The toast title that will be shown when the user has a release perspective which is now deleted
   * @deprecated – no longer needed
   * */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  'release.toast.not-found-release.title': "The '{{title}}' release could not be found",
  /** Error toast for pausing a scheduled draft */
  'release.toast.pause-scheduled-draft.error':
    'Failed to pause the scheduled draft document <strong>{{title}}</strong>: {{error}}',
  /** Error toast for running a scheduled publish immediately */
  'release.toast.publish-scheduled-draft.error':
    'Failed to publish the scheduled draft document <strong>{{title}}</strong>: {{error}}',
  /** Success toast for running a scheduled publish immediately */
  'release.toast.publish-scheduled-draft.success':
    'The scheduled draft document <strong>{{title}}</strong> has been published.',
  /** The toast description that will be shown when the user has a release perspective which is now published */
  'release.toast.published-release.description': 'This release has been unpinned',
  /** The toast title that will be shown when the user has a release perspective which is now published */
  'release.toast.published-release.title': "The '{{title}}' release was published",
  /** Error toast for rescheduling a draft */
  'release.toast.reschedule-scheduled-draft.error':
    'Failed to reschedule the scheduled draft document <strong>{{title}}</strong>: {{error}}',
  /** Success toast for rescheduling a draft */
  'release.toast.reschedule-scheduled-draft.success':
    'The scheduled draft document <strong>{{title}}</strong> has been rescheduled.',
  /** Error toast for scheduling a paused draft */
  'release.toast.schedule-publish.error': 'Failed to schedule draft: {{error}}',
  /** Success toast for scheduling a paused draft */
  'release.toast.schedule-publish.success': 'Scheduled draft successfully',
  /** The toast title that will be shown when the user has a scheduled draft perspective which is now published */
  'release.toast.scheduled-draft-published.title': 'The scheduled draft was published',
  /** Label for when a version of a document has already been added to the release */
  'release.tooltip.already-added': 'A version of this document has already been added',
  /** Label for when a release is scheduled / scheduling and a user can't add a document version to it */
  'release.tooltip.locked': 'This release has been scheduled. Unschedule it to add more documents.',
  /** Label for the release type 'as soon as possible' */
  'release.type.asap': 'As soon as possible',
  /** Label for the release type 'at time', meaning it's a release with a scheduled date */
  'release.type.scheduled': 'At time',
  /** Label for the release type 'undecided' */
  'release.type.undecided': 'Undecided',
  /** Tooltip for the dropdown to show all versions of document */
  'release.version-list.tooltip': 'See all document versions',

  /** Button text for contacting support in the releases misconfiguration dialog */
  'releases.upsell.misconfiguration.contact-support': 'Contact Support',
  /** Header for the releases misconfiguration dialog */
  'releases.upsell.misconfiguration.header': 'Content releases configuration issue',
  /** Message shown in the releases misconfiguration dialog */
  'releases.upsell.misconfiguration.message':
    'Content releases are enabled for your project, but there appears to be a configuration issue with your release limits. Please contact support to have your content releases properly configured.',

  /** Confirm button text for the schedule publish dialog */
  'schedule-publish-dialog.confirm': 'Schedule',
  /** Description for the schedule publish dialog */
  'schedule-publish-dialog.description': 'Select when this document should be published.',
  /** Header for the schedule publish dialog */
  'schedule-publish-dialog.header': 'Schedule draft for publishing',

  /** Title for a scheduled draft release */
  'scheduled-drafts.release.title': 'Scheduled publish',

  /** Label for the dataset of the workspace whose schema failed to compile */
  'schema-errors.location.dataset': 'Dataset',
  /** Label for the project ID of the workspace whose schema failed to compile */
  'schema-errors.location.project-id': 'Project ID',
  /** Label for the source within the workspace whose schema failed to compile
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for older studios that still read it
  'schema-errors.location.source': 'Source',
  /** Title for the section naming the workspace whose schema failed to compile */
  'schema-errors.location.title': 'Error location',
  /** Label for the workspace whose schema failed to compile */
  'schema-errors.location.workspace': 'Workspace',
  /** Title for the schema errors screen */
  'schema-errors.title': 'Schema errors',

  /** Accessibility label to open search action when the search would go fullscreen (eg on narrower screens) */
  'search.action-open-aria-label': 'Open search',
  /** Action label for adding a search filter */
  'search.action.add-filter': 'Add filter',
  /** Action label for clearing search filters */
  'search.action.clear-filters': 'Clear filters',
  /** Label for action to clear recent searches */
  'search.action.clear-recent-searches': 'Clear recent searches',
  /** Accessibility label for action to clear all currently applied document type filters */
  'search.action.clear-type-filters-aria-label': 'Clear checked filters',
  /** Label for action to clear all currently applied document type filters */
  'search.action.clear-type-filters-label': 'Clear',
  /** Accessibility label for when the search is full screen (on narrow screens) and you want to close the search */
  'search.action.close-search-aria-label': 'Close search',
  /** Accessibility label for filtering by document type */
  'search.action.filter-by-document-type-aria-label': 'Filter by document type',
  /** Accessibility action label for removing an already applied search filter */
  'search.action.remove-filter-aria-label': 'Remove filter',
  /**
   * Text displayed when either no document type(s) have been selected, or we need a fallback,
   * eg "Search for all types".
   */
  'search.action.search-all-types': 'Search all documents',
  /**
   * Text displayed when we are able to determine one or more document types that will be used for
   * searching, and can fit within the space assigned by the design.
   */
  'search.action.search-specific-types': 'Search for {{types, list}}',
  /**
   * Text displayed when we are able to determine one or more document types that will be used for
   * searching, but cannot list them all within the space assigned by the design, so we need an
   * additional "and X more" suffix. Allows using pluralization suffixes, eg `_one`, `_other` etc.
   */
  'search.action.search-specific-types-truncated': 'Search for {{types, list}} +{{count}} more',
  /** Dialog title for action to select an asset of unknown type */
  'search.action.select-asset': 'Select asset',
  /** Dialog title for action to select a file asset */
  'search.action.select-asset_file': 'Select file',
  /** Dialog title for action to select an image asset */
  'search.action.select-asset_image': 'Select image',
  /** Accessibility label for when the search is full screen (on narrow screens) and you want to hide filters */
  'search.action.toggle-filters-aria-label_hide': 'Hide filters',
  /** Accessibility label for when the search is full screen (on narrow screens) and you want to show filters */
  'search.action.toggle-filters-aria-label_show': 'Show filters',
  /** Label for when the search is full screen (on narrow screens) and you want to hide filters */
  'search.action.toggle-filters-label_hide': 'Hide filters',
  /** Label for when the search is full screen (on narrow screens) and you want to show filters */
  'search.action.toggle-filters-label_show': 'Show filters',

  /** Tooltip text for the global search button */
  'search.button.tooltip': 'Search',

  /**
   * A list of provided types (use `list` formatter preferably).
   */
  'search.document-type-list': '{{types, list}}',
  /**
   * In the context of a list of document types - no filtering selection has been done,
   * thus the default is "all types".
   */
  'search.document-type-list-all-types': 'All types',
  /**
   * A list of provided types that has been truncated - more types are included but not displayed,
   * thus we need to indicate that there are more. Allows using pluralization suffixes,
   * eg `_one`, `_other` etc.
   */
  'search.document-type-list-truncated': '{{types, list}} +{{count}} more',
  /** Accessibility label for list displaying the available document types */
  'search.document-types-aria-label': 'Document types',
  /** Label for when no document types matching the filter are found */
  'search.document-types-no-matches-found': 'No matches for {{filter}}',
  /** Description for error when a filter cannot be displayed, describes that you should check the schema */
  'search.error.display-filter-description':
    'This may indicate invalid options defined in your schema.',
  /** Title for error when a filter cannot be displayed (mainly a developer-oriented error) */
  'search.error.display-filter-title': 'An error occurred whilst displaying this filter.',
  /** Description for error when no valid asset source is found, describes that you should check the the current studio config */
  'search.error.no-valid-asset-source-check-config-description':
    "Please ensure it's enabled in your studio configuration file.",
  /** Description for error when no valid asset source is found, describes that only the default asset is supported */
  'search.error.no-valid-asset-source-only-default-description':
    'Currently, only the default asset source is supported.',
  /** Title for error when no valid asset sources found */
  'search.error.no-valid-asset-source-title': 'No valid asset sources found.',
  /** Helpful description for when search returned an error that we are not able to describe in detail */
  'search.error.unspecified-error-help-description': 'Please try again or check your connection',
  /** Title label for when search returned an error that we are not able to describe in detail */
  'search.error.unspecified-error-title': 'Something went wrong while searching',
  /**
   * Label for "All fields", a label that appears above the list of available fields when filtering.
   * If one or more document type has been chosen as filter, this label is replaced with a group of
   * fields per selected document type
   */
  'search.filter-all-fields-header': 'All fields',
  /** Label for the action of changing from one file to a different file in asset search filter */
  'search.filter-asset-change_file': 'Change file',
  /** Label for the action of changing from one image to a different image in asset search filter */
  'search.filter-asset-change_image': 'Change image',
  /** Label for the action of clearing the currently selected asset in an image/file filter */
  'search.filter-asset-clear': 'Clear',
  /** Label for the action of selecting a file in asset search filter */
  'search.filter-asset-select_file': 'Select file',
  /** Label for the action of selecting an image in asset search filter */
  'search.filter-asset-select_image': 'Select image',
  /** Label for boolean filter - false */
  'search.filter-boolean-false': 'False',
  /** Label for boolean filter - true */
  'search.filter-boolean-true': 'True',
  /** Accessibility label for list that lets you filter fields by title, when adding a new filter in search */
  'search.filter-by-title-aria-label': 'Filter by title',
  /** Accessibility label for date filter input */
  'search.filter-date-aria-label': 'Date',
  /** Accessibility label for selecting end date on the date range search filter */
  'search.filter-date-range-end-date-aria-label': 'End date',
  /** Accessibility label for selecting start date on the date range search filter */
  'search.filter-date-range-start-date-aria-label': 'Start date',
  /** Accessibility label for selecting the unit (day/month/year) when adding "X days ago" search filter */
  'search.filter-date-unit-aria-label': 'Select unit',
  /**
   * Label for "Days"/"Months"/"Years" when selecting it as unit in "X days ago" search filter.
   * Capitalized, as it would be listed in a dropdown.
   */
  'search.filter-date-unit_days': 'Days',
  'search.filter-date-unit_months': 'Months',
  'search.filter-date-unit_years': 'Years',
  /** Accessibility label for the input value (days/months/years) when adding "X days ago" search filter */
  'search.filter-date-value-aria-label': 'Unit value',
  /** Label for "field description" shown in tooltip when navigating list of possible fields to filter */
  'search.filter-field-tooltip-description': 'Field description',
  /** Label for "field name" shown in tooltip when navigating list of possible fields to filter */
  'search.filter-field-tooltip-name': 'Field name',
  /** Label for "Used in document types", a list of the document types a field appears in. Shown in tooltip when navigating list of possible fields to filter */
  'search.filter-field-tooltip-used-in-document-types': 'Used in document types',
  /** Label for when no fields/filters are found for the given term */
  'search.filter-no-matches-found': 'No matches for {{filter}}',
  /** Placeholder value for maximum numeric value filter */
  'search.filter-number-max-value-placeholder': 'Max value',
  /** Placeholder value for minimum numeric value filter */
  'search.filter-number-min-value-placeholder': 'Min value',
  /** Placeholder value for the number filter */
  'search.filter-number-value-placeholder': 'Value',
  /** Placeholder for the "Filter" input, when narrowing possible fields/filters */
  'search.filter-placeholder': 'Filter',
  /** Label for the action of clearing the currently selected document in a reference filter */
  'search.filter-reference-clear': 'Clear',
  /**
   * Label for "shared fields", a label that appears above a list of fields that all filtered types
   * have in common, when adding a new filter. For instance, if "book" and "employee" both have a
   * "title" field, this field would be listed under "shared fields".
   * */
  'search.filter-shared-fields-header': 'Shared fields',
  /** Placeholder value for the string filter */
  'search.filter-string-value-placeholder': 'Value',
  /** Label/placeholder prompting user to select one of the predefined, allowed values for a string field */
  'search.filter-string-value-select-predefined-value': 'Select…',
  /** Accessibility label for the "Filters" list, that is shown when using "Add filter" in search (singular) */
  'search.filters-aria-label_one': 'Filter',
  /** Accessibility label for the "Filters" list, that is shown when using "Add filter" in search (plural) */
  'search.filters-aria-label_other': 'Filters',
  /** Label for instructions on how to use the search - displayed when no recent searches are available */
  'search.instructions': 'Use <ControlsIcon/> to refine your search',
  /** Helpful description for when no search results are found */
  'search.no-results-help-description': 'Try another keyword or adjust your filters',
  /** Title label for when no search results are found */
  'search.no-results-title': 'No results found',
  /**
   * Individual search operators.
   *
   * The `name` variant is the form we use when the user is building a query, and selecting from a
   * list of available operators for a field. Keep in mind that since the user knows what the field
   * represents, we do not need to contextualize too much, and that the user may not be a developer
   * eg prefer "quantity is" over "array has length". Additionally, (if applicable in language) use
   * lowercased names.
   *
   * The `description` variant is the form shown once the filter has enough information to apply,
   * and is shown in the list of applied filters. It is passed components that _should_ be used to
   * compose the filter string, and to format them correctly:
   *
   * `<Field/>` - eg "Bird species", "Category", "Date of birth"
   * `<Operator>operator text</Operator>` - eg "has ≤", "includes", "is"
   * `<Value>{{value}}</Value>` - eg "Hawk", "Sparrow", "Eagle"
   *
   * Where applicable, a `count` is passed, allowing you to pluralize where needed, by using
   * suffixes such as `_zero`, `_one`, `_other` etc.
   *
   * Prefer (reasonable) brevity since many filters may be applied. For instance:
   * `<Field/> has ≤ <Value/>` may be better than
   * `<Field/> has less than or equal to <Value/>`
   **/
  /* Array should have a count the given filter value */
  'search.operator.array-count-equal.description_one':
    '<Field/> <Operator>has</Operator> <Value>{{count}} item</Value>',
  'search.operator.array-count-equal.description_other':
    '<Field/> <Operator>has</Operator> <Value>{{count}} items</Value>',
  'search.operator.array-count-equal.name': 'quantity is',
  /* Array should have a count greater than given filter value */
  'search.operator.array-count-gt.description_one':
    '<Field/> <Operator>has ></Operator> <Value>{{count}} item</Value>',
  'search.operator.array-count-gt.description_other':
    '<Field/> <Operator>has ></Operator> <Value>{{count}} items</Value>',
  'search.operator.array-count-gt.name': 'quantity greater than',
  /* Array should have a count greater than or equal to the given filter value */
  'search.operator.array-count-gte.description_one':
    '<Field/> <Operator>has ≥</Operator> <Value>{{count}} item</Value>',
  'search.operator.array-count-gte.description_other':
    '<Field/> <Operator>has ≥</Operator> <Value>{{count}} items</Value>',
  'search.operator.array-count-gte.name': 'quantity greater than or equal to',
  /* Array should have a count less than given filter value */
  'search.operator.array-count-lt.description_one':
    '<Field/> <Operator>has <</Operator> <Value>{{count}} item</Value>',
  'search.operator.array-count-lt.description_other':
    '<Field/> <Operator>has <</Operator> <Value>{{count}} items</Value>',
  'search.operator.array-count-lt.name': 'quantity less than',
  /* Array should have a count less than or equal to the given filter value */
  'search.operator.array-count-lte.description_one':
    '<Field/> <Operator>has ≤</Operator> <Value>{{count}} item</Value>',
  'search.operator.array-count-lte.description_other':
    '<Field/> <Operator>has ≤</Operator> <Value>{{count}} items</Value>',
  'search.operator.array-count-lte.name': 'quantity less than or equal to',
  /* Array should have a count that is not equal to the given filter value */
  'search.operator.array-count-not-equal.description_one':
    '<Field/> <Operator>does not have</Operator> <Value>{{count}} item</Value>',
  'search.operator.array-count-not-equal.description_other':
    '<Field/> <Operator>does not have</Operator> <Value>{{count}} items</Value>',
  'search.operator.array-count-not-equal.name': 'quantity is not',
  /**
   * Array should have a count within the range of given filter values.
   * Gets passed `{{from}}` and `{{to}}` values.
   **/
  'search.operator.array-count-range.description':
    '<Field/> <Operator>has between</Operator> <Value>{{from}} → {{to}} items</Value>',
  'search.operator.array-count-range.name': 'quantity is between',
  /* Array should include the given value */
  'search.operator.array-list-includes.description':
    '<Field/> <Operator>includes</Operator> <Value>{{value}}</Value>',
  'search.operator.array-list-includes.name': 'includes',
  /* Array should not include the given value */
  'search.operator.array-list-not-includes.description':
    '<Field/> <Operator>does not include</Operator> <Value>{{value}}</Value>',
  'search.operator.array-list-not-includes.name': 'does not include',
  /* Array should include the given reference */
  'search.operator.array-reference-includes.description':
    '<Field/> <Operator>includes</Operator> <Value>{{value}}</Value>',
  'search.operator.array-reference-includes.name': 'includes',
  /* Array should not include the given reference */
  'search.operator.array-reference-not-includes.description':
    '<Field/> <Operator>does not include</Operator> <Value>{{value}}</Value>',
  'search.operator.array-reference-not-includes.name': 'does not include',
  /* Asset (file) should be the selected asset */
  'search.operator.asset-file-equal.description':
    '<Field/> <Operator>is</Operator> <Value>{{value}}</Value>',
  'search.operator.asset-file-equal.name': 'is',
  /* Asset (file) should not be the selected asset */
  'search.operator.asset-file-not-equal.description':
    '<Field/> <Operator>is not</Operator> <Value>{{value}}</Value>',
  'search.operator.asset-file-not-equal.name': 'is not',
  /* Asset (image) should be the selected asset */
  'search.operator.asset-image-equal.description':
    '<Field/> <Operator>is</Operator> <Value>{{value}}</Value>',
  'search.operator.asset-image-equal.name': 'is',
  /* Asset (image) should not be the selected asset */
  'search.operator.asset-image-not-equal.description':
    '<Field/> <Operator>is not</Operator> <Value>{{value}}</Value>',
  'search.operator.asset-image-not-equal.name': 'is not',
  /**
   * Boolean value should be the given filter value (true/false).
   * Context passed is `true` and `false`, allowing for more specific translations:
   * - `search.operator.boolean-equal.description_true`
   * - `search.operator.boolean-equal.description_false`
   */
  'search.operator.boolean-equal.description':
    '<Field/> <Operator>is</Operator> <Value>{{value}}</Value>',
  'search.operator.boolean-equal.name': 'is',
  /* Date should be after (later than) given filter value */
  'search.operator.date-after.description':
    '<Field/> <Operator>is after</Operator> <Value>{{value}}</Value>',
  'search.operator.date-after.name': 'after',
  /* Date should be before (earlier than) given filter value */
  'search.operator.date-before.description':
    '<Field/> <Operator>is before</Operator> <Value>{{value}}</Value>',
  'search.operator.date-before.name': 'before',
  /* Date should be the given filter value */
  'search.operator.date-equal.description':
    '<Field/> <Operator>is</Operator> <Value>{{value}}</Value>',
  'search.operator.date-equal.name': 'is',
  /* Date should be within the given filter value range (eg "within the last X days") */
  'search.operator.date-last.description':
    '<Field/> <Operator>is in the last</Operator> <Value>{{value}}</Value>',
  'search.operator.date-last.name': 'last',
  /* Date should not be the given filter value */
  'search.operator.date-not-equal.description':
    '<Field/> <Operator>is not</Operator> <Value>{{value}}</Value>',
  'search.operator.date-not-equal.name': 'is not',
  /* Date should be within the range of given filter values */
  'search.operator.date-range.description': '<Field/> <Operator>is between</Operator> <Value/>',
  'search.operator.date-range.name': 'is between',
  /* Date and time should be after (later than) given filter value */
  'search.operator.date-time-after.description':
    '<Field/> <Operator>is after</Operator> <Value>{{value}}</Value>',
  'search.operator.date-time-after.name': 'after',
  /* Date and time should be before (earlier than) given filter value */
  'search.operator.date-time-before.description':
    '<Field/> <Operator>is before</Operator> <Value>{{value}}</Value>',
  'search.operator.date-time-before.name': 'before',
  /* Date and time should be the given filter value */
  'search.operator.date-time-equal.description':
    '<Field/> <Operator>is</Operator> <Value>{{value}}</Value>',
  'search.operator.date-time-equal.name': 'is',
  /* Date and time should be within the given filter value range (eg "within the last X days") */
  'search.operator.date-time-last.description':
    '<Field/> <Operator>is in the last</Operator> <Value>{{value}}</Value>',
  'search.operator.date-time-last.name': 'last',
  /* Date and time should not be the given filter value */
  'search.operator.date-time-not-equal.description':
    '<Field/> <Operator>is not</Operator> <Value>{{value}}</Value>',
  'search.operator.date-time-not-equal.name': 'is not',
  /* Date and time should be within the range of given filter values */
  'search.operator.date-time-range.description':
    '<Field/> <Operator>is between</Operator> <Value/>',
  'search.operator.date-time-range.name': 'is between',
  /* Value should be defined */
  'search.operator.defined.description':
    '<Field/> <Operator>is</Operator> <Value>not empty</Value>',
  'search.operator.defined.name': 'not empty',
  /* Value should not be defined */
  'search.operator.not-defined.description':
    '<Field/> <Operator>is</Operator> <Value>empty</Value>',
  'search.operator.not-defined.name': 'empty',
  /* Number should be the given filter value */
  'search.operator.number-equal.description':
    '<Field/> <Operator>is</Operator> <Value>{{value}}</Value>',
  'search.operator.number-equal.name': 'is',
  /* Number should be greater than given filter value */
  'search.operator.number-gt.description':
    '<Field/> <Operator>></Operator> <Value>{{value}}</Value>',
  'search.operator.number-gt.name': 'greater than',
  /* Number should be greater than or the given filter value */
  'search.operator.number-gte.description':
    '<Field/> <Operator>≥</Operator> <Value>{{value}}</Value>',
  'search.operator.number-gte.name': 'greater than or equal to',
  /* Number should be less than given filter value */
  'search.operator.number-lt.description':
    '<Field/> <Operator><</Operator> <Value>{{value}}</Value>',
  'search.operator.number-lt.name': 'less than',
  /* Number should be less than or the given filter value */
  'search.operator.number-lte.description':
    '<Field/> <Operator>≤</Operator> <Value>{{value}}</Value>',
  'search.operator.number-lte.name': 'less than or equal to',
  /* Number should not be the given filter value */
  'search.operator.number-not-equal.description':
    '<Field/> <Operator>is not</Operator> <Value>{{value}}</Value>',
  'search.operator.number-not-equal.name': 'is not',
  /* Number should be within the range of given filter values */
  'search.operator.number-range.description':
    '<Field/> <Operator>is between</Operator> <Value>{{from}} → {{to}}</Value>',
  'search.operator.number-range.name': 'is between',
  /* Portable Text should contain the given filter value */
  'search.operator.portable-text-contains.description':
    '<Field/> <Operator>contains</Operator> <Value>{{value}}</Value>',
  'search.operator.portable-text-contains.name': 'contains',
  /* Portable Text should be the given filter value */
  'search.operator.portable-text-equal.description':
    '<Field/> <Operator>is</Operator> <Value>{{value}}</Value>',
  'search.operator.portable-text-equal.name': 'is',
  /* Portable Text should not contain the given filter value */
  'search.operator.portable-text-not-contains.description':
    '<Field/> <Operator>does not contain</Operator> <Value>{{value}}</Value>',
  'search.operator.portable-text-not-contains.name': 'does not contain',
  /* Portable Text should not be the given filter value */
  'search.operator.portable-text-not-equal.description':
    '<Field/> <Operator>is not</Operator> <Value>{{value}}</Value>',
  'search.operator.portable-text-not-equal.name': 'is not',
  /* References the given asset (file) */
  'search.operator.reference-asset-file.description':
    '<Field/> <Operator>→</Operator> <Value>{{value}}</Value>',
  'search.operator.reference-asset-file.name': 'file',
  /* References the given asset (image) */
  'search.operator.reference-asset-image.description':
    '<Field/> <Operator>→</Operator> <Value>{{value}}</Value>',
  'search.operator.reference-asset-image.name': 'image',
  /* References the given document */
  'search.operator.reference-document.description':
    '<Field/> <Operator>→</Operator> <Value>{{value}}</Value>',
  'search.operator.reference-document.name': 'document',
  /* Reference should be the given document */
  'search.operator.reference-equal.description':
    '<Field/> <Operator>is</Operator> <Value>{{value}}</Value>',
  'search.operator.reference-equal.name': 'is',
  /* Reference should not be the given document */
  'search.operator.reference-not-equal.description':
    '<Field/> <Operator>is not</Operator> <Value>{{value}}</Value>',
  'search.operator.reference-not-equal.name': 'is not',
  /* Slug contains the given value */
  'search.operator.slug-contains.description':
    '<Field/> <Operator>contains</Operator> <Value>{{value}}</Value>',
  'search.operator.slug-contains.name': 'contains',
  /* Slug equals the given filter value */
  'search.operator.slug-equal.description':
    '<Field/> <Operator>is</Operator> <Value>{{value}}</Value>',
  'search.operator.slug-equal.name': 'is',
  /* Slug does not contain the given value */
  'search.operator.slug-not-contains.description':
    '<Field/> <Operator>does not contain</Operator> <Value>{{value}}</Value>',
  'search.operator.slug-not-contains.name': 'does not contain',
  /* Slug does not equal the given filter value */
  'search.operator.slug-not-equal.description':
    '<Field/> <Operator>is not</Operator> <Value>{{value}}</Value>',
  'search.operator.slug-not-equal.name': 'is not',
  /* String contains the given filter value */
  'search.operator.string-contains.description':
    '<Field/> <Operator>contains</Operator> <Value>{{value}}</Value>',
  'search.operator.string-contains.name': 'contains',
  /* String equals the given filter value */
  'search.operator.string-equal.description':
    '<Field/> <Operator>is</Operator> <Value>{{value}}</Value>',
  'search.operator.string-equal.name': 'is',
  /* String equals one of the predefined allowed values */
  'search.operator.string-list-equal.description':
    '<Field/> <Operator>is</Operator> <Value>{{value}}</Value>',
  'search.operator.string-list-equal.name': 'is',
  /* String does not equal one of the predefined allowed values */
  'search.operator.string-list-not-equal.description':
    '<Field/> <Operator>is not</Operator> <Value>{{value}}</Value>',
  'search.operator.string-list-not-equal.name': 'is not',
  /* String does not contain the given filter value */
  'search.operator.string-not-contains.description':
    '<Field/> <Operator>does not contain</Operator> <Value>{{value}}</Value>',
  'search.operator.string-not-contains.name': 'does not contain',
  /* String does not equal the given filter value */
  'search.operator.string-not-equal.description':
    '<Field/> <Operator>is not</Operator> <Value>{{value}}</Value>',
  'search.operator.string-not-equal.name': 'is not',
  /** Label for the "Best match" search ordering type */
  'search.ordering.best-match-label': 'Best match',
  /** Label for the "Created: Oldest first" search ordering type */
  'search.ordering.created-ascending-label': 'Created: Oldest first',
  /** Label for the "Created: Newest first" search ordering type */
  'search.ordering.created-descending-label': 'Created: Newest first',
  /** Label for the "Updated: Oldest first" search ordering type */
  'search.ordering.updated-ascending-label': 'Updated: Oldest first',
  /** Label for the "Updated: Newest first" search ordering type */
  'search.ordering.updated-descending-label': 'Updated: Newest first',
  /** Placeholder text for the global search input field */
  'search.placeholder': 'Search',
  /** Accessibility label for the recent searches section, shown when no valid search terms has been given */
  'search.recent-searches-aria-label': 'Recent searches',
  /** Label/heading shown for the recent searches section */
  'search.recent-searches-label': 'Recent searches',
  /** Accessibility label for the search results section, shown when the user has typed valid terms */
  'search.search-results-aria-label': 'Search results',
  /** Accessibility label for the navbar status button */
  'status-button.aria-label': 'Configuration status',

  /* Time zone handling */
  'time-zone.action.search-for-timezone-placeholder': 'Search for a city or time zone',
  /* Label for the local time zone button */
  'time-zone.action.select-local-time-zone': 'Select local time zone',
  /* Dialog info for the time zone dialog */
  'time-zone.dialog-info.content-releases':
    'The selected time zone will change how dates are represented in content releases.',
  /* Dialog info for the time zone dialog */
  'time-zone.dialog-info.input':
    'The selected time zone will change how dates are represented only for this input in this document.',
  /* Dialog info for the time zone dialog */
  'time-zone.dialog-info.scheduled-publishing':
    'The selected time zone will change how dates are represented in schedules.',
  /* Label for the local time zone button */
  'time-zone.local-time': 'local time',
  /* Label for the time zone button */
  'time-zone.time-zone': 'Time zone',
  /**
   * Tooltip content for the time zone dialog
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- locale keys are kept for studios on older versions
  'time-zone.time-zone-tooltip-content-releases':
    'Displaying releases in {{alternativeName}} GMT{{offset}}',
  /* Tooltip content for the time zone dialog */
  'time-zone.time-zone-tooltip-input':
    'Displaying <em>{{title}}</em> in {{alternativeName}} GMT{{offset}}',
  /**
   * Tooltip content for the time zone dialog
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- locale keys are kept for studios on older versions
  'time-zone.time-zone-tooltip-scheduled-publishing':
    'Displaying schedules in {{alternativeName}} GMT{{offset}}',

  /** Title for the changes tooltip in the history inspector*/
  'timeline.changes.title': 'Changes by',
  /** Description for error when the timeline for the given document can't be loaded */
  'timeline.error.load-document-changes-description':
    'Document history transactions have not been affected.',
  /** Title for error when the timeline for the given document can't be loaded */
  'timeline.error.load-document-changes-title':
    'An error occurred whilst retrieving document changes.',
  /** Description for error when the timeline for the given document can't be loaded */
  'timeline.error.load-document-changes-version-description':
    'Enable the events API through the Studio config to view document history.',
  /** Title for error when the timeline for the given version document can't be loaded */
  'timeline.error.load-document-changes-version-title':
    'Version documents history is only available through the Events API.',
  /** Error description for when the document doesn't have history */
  'timeline.error.no-document-history-description':
    'When changing the content of the document, the document versions will appear in this menu.',
  /** Error title for when the document doesn't have history */
  'timeline.error.no-document-history-title': 'No document history',
  /** Error prompt when revision cannot be loaded */
  'timeline.error.unable-to-load-revision': 'Unable to load revision',
  /** Label for when the timeline item is the latest in the history */
  'timeline.latest': 'Latest',

  /** Label for latest revision for timeline menu dropdown */
  'timeline.latest-revision': 'Latest revision',
  /**
   * Label for latest revision for timeline menu dropdown
   * @deprecated as of `v3.47.0` `timeline.latest-revision` should be used instead. Note: _usage_ of this key is deprecated, but Studios on `< v3.47.0` still require this key to be _defined_
   * */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  'timeline.latest-version': 'Latest revision',
  /** The aria-label for the list of revisions in the timeline */
  'timeline.list.aria-label': 'Document revisions',
  /** Label for loading history */
  'timeline.loading-history': 'Loading history…',
  /* Label for when no previous since events are available*/
  'timeline.no-previous-events': 'No previous events',
  /** Label shown in review changes timeline when a document has been created */
  'timeline.operation.created': 'Created',
  /** Label shown in review changes timeline when a document was initially created */
  'timeline.operation.created-initial': 'Created',
  /** Label shown in review changes timeline when a document was initially created, with a timestamp */
  'timeline.operation.created-initial_timestamp': 'Created: {{timestamp, datetime}}',
  /** Label shown in review changes timeline when a document has been created, with a timestamp */
  'timeline.operation.created_timestamp': 'Created: {{timestamp, datetime}}',
  /** Label shown in review changes timeline when a document has been deleted */
  'timeline.operation.deleted': 'Deleted',
  /** Label shown in review changes timeline when a document has been deleted, with a timestamp */
  'timeline.operation.deleted_timestamp': 'Deleted: {{timestamp, datetime}}',
  /** Label shown in review changes timeline when a draft document has been created*/
  'timeline.operation.draft-created': 'Draft created',
  /** Label shown in review changes timeline when a draft document has been created, with a timestamp */
  'timeline.operation.draft-created_timestamp': 'Draft created: {{timestamp, datetime}}',
  /** Label shown in review changes timeline when a draft has been discarded */
  'timeline.operation.draft-discarded': 'Discarded draft',
  /** Label shown in review changes timeline when a draft has been discarded, with a timestamp */
  'timeline.operation.draft-discarded_timestamp': 'Discarded draft: {{timestamp, datetime}}',
  /** Label shown in review changes timeline when a draft has been edited */
  'timeline.operation.edited-draft': 'Edited',
  /** Label shown in review changes timeline when a draft has been edited, with a timestamp */
  'timeline.operation.edited-draft_timestamp': 'Edited: {{timestamp, datetime}}',
  /** Label shown in review changes timeline when a document has been edited live */
  'timeline.operation.edited-live': 'Live edited',
  /** Label shown in review changes timeline when a document has been edited live, with a timestamp */
  'timeline.operation.edited-live_timestamp': 'Live edited: {{timestamp, datetime}}',
  /** Label shown in review changes timeline event when transactions have been deleted by retention policy */
  'timeline.operation.history-cleared': 'Deleted by retention policy',
  /** Label shown in review changes timeline when a document was published */
  'timeline.operation.published': 'Published',
  /** Label shown in review changes timeline when a document was published, with a timestamp */
  'timeline.operation.published_timestamp': 'Published: {{timestamp, datetime}}',
  /** Label shown in review changes timeline when a document was unpublished */
  'timeline.operation.unpublished': 'Unpublished',
  /** Label shown in review changes timeline when a document was unpublished, with a timestamp */
  'timeline.operation.unpublished_timestamp': 'Unpublished: {{timestamp, datetime}}',

  /** Label shown in review changes timeline when a document version has been created */
  'timeline.operation.version-created': 'Version created',
  /** Label shown in review changes timeline when a document version has been created, with a timestamp */
  'timeline.operation.version-created_timestamp': 'Version created: {{timestamp, datetime}}',
  /** Label shown in review changes timeline when a document version has been discarded */
  'timeline.operation.version-discarded': 'Version discarded',
  /** Label shown in review changes timeline when a document version has been discarded, with a timestamp */
  'timeline.operation.version-discarded_timestamp': 'Version discarded: {{timestamp, datetime}}',
  /**
   * Label for determining since which version the changes for timeline menu dropdown are showing.
   * Receives the time label as a parameter (`timestamp`).
   */
  'timeline.since': '{{timestamp, datetime}}',
  /** Label for missing change version for timeline menu dropdown are showing */
  'timeline.since-version-missing': 'Since: unknown version',

  /** Aria label for the action buttons in the PTE toolbar */
  'toolbar.portable-text.action-button-aria-label': '{{action}}',

  /** Label and tooltip of the navbar button that lists the tours of Studio changes */
  'tours.menu.button-label': 'Tours',
  /** Label on a guide in the Tours menu, to tell it apart from the tours of changes */
  'tours.menu.guide-badge': 'Guide',
  /** Accessible label of the dot on a tour in the Tours menu that has not been seen yet */
  'tours.menu.unseen': 'Not seen yet',
  /** Tour card button that goes to the previous step */
  /** Description of the Studio tour about Group by variant in document lists */
  'tours.document-list-group-by-variant.description':
    'Split a list into documents with and without the selected variant.',
  /** Body of the Group by variant tour step, on a document list */
  'tours.document-list-group-by-variant.step.list.body':
    'In the list menu (⋯), Group by variant splits the list into the documents with the selected variant and the ones that show Default. Lists sort by title, so they hold still when you switch variants.',
  /** Title of the Group by variant tour step */
  'tours.document-list-group-by-variant.step.list.title': 'Group this list by variant',
  /** Title of the Studio tour about Group by variant */
  'tours.document-list-group-by-variant.title': 'Group a list by variant',
  /** Description of the Studio tour about the Variant and Version pickers */
  'tours.document-variant-version.description':
    'Pick who sees a document and when it goes live, right in its header.',
  /** Body of the tour step on the document header Variant picker */
  'tours.document-variant-version.step.variant.body':
    'Variant picks who sees the content, such as members or a market. Your pick applies across Studio: the list, search and previews show it too.',
  /** Where the variant picker used to be, shown as "Before:" in the tour */
  'tours.document-variant-version.step.variant.previously': 'The variant was picked in the navbar.',
  /** Title of the tour step on the document header Variant picker */
  'tours.document-variant-version.step.variant.title': 'Pick the variant in the document',
  /** Body of the tour step on the Versions menu */
  'tours.document-variant-version.step.version.body':
    'Version picks when it goes live: Published, Draft, or a release. The releases this document is in come first.',
  /** What the Versions menu replaced, shown as "Before:" in the tour */
  'tours.document-variant-version.step.version.previously':
    'Published, Draft and Releases were three separate pills.',
  /** Title of the tour step on the Versions menu */
  'tours.document-variant-version.step.version.title': 'One menu for versions',
  /** Title of the Studio tour about the document header pickers */
  'tours.document-variant-version.title': 'Variant and Version, in the document',
  /** Text on the "Show me" card while what it points at is not on screen yet */
  'tours.coach.waiting': 'Open it to continue. Studio is not dimmed until it is on screen.',
  /** Beat count on the "Show me" card */
  'tours.coach.beat-count': '{{current}} of {{total}}',
  /** Button that leaves "Show me" */
  'tours.coach.action.exit': 'Exit',
  /** Button that goes back one beat in "Show me" */
  'tours.coach.action.back': 'Back',
  /** Button that moves to the next beat in "Show me" */
  'tours.coach.action.next': 'Next',
  /** Button on the last beat of "Show me" */
  'tours.coach.action.done': 'Done',
  /** Button that picks "Show me" up again after a click elsewhere paused it */
  'tours.coach.action.resume': 'Resume',
  /** Text on the small card shown while "Show me" is paused */
  'tours.coach.paused': 'Show me is paused',
  /** Description of the getting started guide for Content Variants, shown in the Tours menu */
  'tours.getting-started-variants.description':
    'A checklist from your first variant definition to a published variant.',
  /** Body of the step "Add it to a release" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.add-to-release.body':
    'To publish the variant later together with other changes, add it to a release.',
  /** Where to look for the step "Add it to a release" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.add-to-release.where':
    'The version menu in the document header.',
  /** Title of the step "Add it to a release" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.add-to-release.title': 'Add it to a release',
  /** Show me, beat 1 of the step "Add it to a release" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.add-to-release.show-me.1': 'Open the Version menu.',
  /** Show me, beat 2 of the step "Add it to a release" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.add-to-release.show-me.2':
    'Choose a release under “Add this document to”. The variant version goes with that release.',
  /** Body of the step "Change only what differs" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.change-field.body':
    'Edit a field for this variant. A mark next to the field shows that it differs from the Default.',
  /** Where to look for the step "Change only what differs" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.change-field.where': 'Any field in the document form.',
  /** Title of the step "Change only what differs" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.change-field.title': 'Change only what differs',
  /** Show me, beat 1 of the step "Change only what differs" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.change-field.show-me.1':
    'Change one field, for example the title. Fields you change get a mark: they now differ from the Default.',
  /** Show me, beat 2 of the step "Change only what differs" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.change-field.show-me.2':
    'This mark shows the field differs from the Default. Fields you leave alone stay the same as the Default.',
  /** Body of the step "Clean up" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.clean-up.body':
    'Delete the test variants and variant definitions that you do not need. Then select Mark as done.',
  /** Where to look for the step "Clean up" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.clean-up.where': 'Manage versions, and the Variants tool.',
  /** Title of the step "Clean up" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.clean-up.title': 'Clean up',
  /** Show me, beat 1 of the step "Clean up" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.clean-up.show-me.1':
    'On your practice document, open the menu next to Publish.',
  /** Show me, beat 2 of the step "Clean up" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.clean-up.show-me.2':
    'Delete the variant version, then the document. Studio asks you to confirm each.',
  /** Show me, beat 3 of the step "Clean up" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.clean-up.show-me.3': 'Open the Variants tool.',
  /** Show me, beat 4 of the step "Clean up" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.clean-up.show-me.4': 'Open the definition you made.',
  /** Show me, beat 5 of the step "Clean up" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.clean-up.show-me.5': 'Open its menu.',
  /** Show me, beat 6 of the step "Clean up" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.clean-up.show-me.6':
    'Select Delete variant definition, and confirm.',
  /** Body of the step "Compare with the Default" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.compare-default.body':
    'Open Compare versions to see the variant and the Default side by side.',
  /** Where to look for the step "Compare with the Default" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.compare-default.where':
    'The compare button in Manage versions.',
  /** Title of the step "Compare with the Default" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.compare-default.title': 'Compare with the Default',
  /** Show me, beat 1 of the step "Compare with the Default" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.compare-default.show-me.1': 'Open Manage versions.',
  /** Show me, beat 2 of the step "Compare with the Default" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.compare-default.show-me.2': 'Select Compare versions.',
  /** Show me, beat 3 of the step "Compare with the Default" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.compare-default.show-me.3':
    'The Default is on one side and your variant on the other. Changed fields are marked: green is added, red is removed.',
  /** Body of the step "Create a variant definition" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.create-definition.body':
    'Select New variant definition. Give it a name and create it. Studio then opens its page.',
  /** Where to look for the step "Create a variant definition" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.create-definition.where':
    'In the Variants tool, at the top right.',
  /** Title of the step "Create a variant definition" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.create-definition.title': 'Create a variant definition',
  /** Show me, beat 1 of the step "Create a variant definition" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.create-definition.show-me.1':
    'Open the Variants tool, on its list of variant definitions.',
  /** Show me, beat 2 of the step "Create a variant definition" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.create-definition.show-me.2':
    'Select New variant definition.',
  /** Show me, beat 3 of the step "Create a variant definition" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.create-definition.show-me.3':
    'Give it a name, for example “Tour members”.',
  /** Show me, beat 4 of the step "Create a variant definition" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.create-definition.show-me.4':
    'Add a condition: who sees this variant. The conditions you can choose come from how your studio is set up. Then select Next.',
  /** Show me, beat 5 of the step "Create a variant definition" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.create-definition.show-me.5':
    'Select Create. Studio opens the new definition.',
  /** Body of the step "Create a variant of the document" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.create-variant.body':
    'The document has no version for this variant yet. Open Manage versions and select Create variant.',
  /** Where to look for the step "Create a variant of the document" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.create-variant.where':
    'Manage versions, at the bottom of the document.',
  /** Title of the step "Create a variant of the document" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.create-variant.title': 'Create a variant of the document',
  /** Show me, beat 1 of the step "Create a variant of the document" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.create-variant.show-me.1':
    'This banner says the document has no version for this variant yet. You make one in the document inventory.',
  /** Show me, beat 2 of the step "Create a variant of the document" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.create-variant.show-me.2': 'Open Manage versions.',
  /** Show me, beat 3 of the step "Create a variant of the document" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.create-variant.show-me.3':
    'The inventory lists every version of the document: Published, Drafts and releases, for the Default and each variant.',
  /** Label of a part of Studio, in beat 3 of "Show me" for the step "Create a variant of the document" */
  'tours.getting-started-variants.step.create-variant.show-me.3.callout.create':
    'Create a variant from here',
  /** Show me, beat 4 of the step "Create a variant of the document" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.create-variant.show-me.4': 'Select Create variant.',
  /** Show me, beat 5 of the step "Create a variant of the document" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.create-variant.show-me.5':
    'Variant: choose who sees it. Pick your definition.',
  /** Show me, beat 6 of the step "Create a variant of the document" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.create-variant.show-me.6':
    'Add to: keep Drafts. You can also add it to an open release.',
  /** Show me, beat 7 of the step "Create a variant of the document" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.create-variant.show-me.7':
    'Start from: the version to copy. The Default is a good start.',
  /** Show me, beat 8 of the step "Create a variant of the document" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.create-variant.show-me.8':
    'Select Create. Studio opens the new version.',
  /** Body of the step "Find it in the list" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.find-in-list.body':
    'In the document list, group the list by variant. Documents that have this variant show under With this variant.',
  /** Where to look for the step "Find it in the list" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.find-in-list.where': 'The menu of the document list.',
  /** Title of the step "Find it in the list" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.find-in-list.title': 'Find it in the list',
  /** Show me, beat 1 of the step "Find it in the list" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.find-in-list.show-me.1':
    'Open the menu of the document list.',
  /** Show me, beat 2 of the step "Find it in the list" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.find-in-list.show-me.2': 'Select Group by variant.',
  /** Show me, beat 3 of the step "Find it in the list" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.find-in-list.show-me.3':
    'Documents with this variant come first. A filled mark means the document has the variant. An outline means it shows the Default.',
  /** Body of the step "Meet variant definitions" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.meet-definitions.body':
    'A variant definition names a variant, such as a market or an audience. Open one in the Variants tool to see its details.',
  /** Where to look for the step "Meet variant definitions" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.meet-definitions.where': 'In the navbar, select Variants.',
  /** Title of the step "Meet variant definitions" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.meet-definitions.title': 'Meet variant definitions',
  /** Show me, beat 1 of the step "Meet variant definitions" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.meet-definitions.show-me.1': 'Open the Variants tool.',
  /** Show me, beat 2 of the step "Meet variant definitions" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.meet-definitions.show-me.2':
    'These are your variant definitions. Each one says who a version of your content is for: an audience, a market or a locale.',
  /** Label of a part of Studio, in beat 2 of "Show me" for the step "Meet variant definitions" */
  'tours.getting-started-variants.step.meet-definitions.show-me.2.callout.row':
    'A definition and its conditions',
  /** Label of a part of Studio, in beat 2 of "Show me" for the step "Meet variant definitions" */
  'tours.getting-started-variants.step.meet-definitions.show-me.2.callout.new':
    'Make a new one here',
  /** Show me, beat 3 of the step "Meet variant definitions" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.meet-definitions.show-me.3':
    'Open a definition to see it in full.',
  /** Show me, beat 4 of the step "Meet variant definitions" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.meet-definitions.show-me.4':
    'The conditions say when someone sees this variant. Below them are the documents that have a version for it.',
  /** Label of a part of Studio, in beat 4 of "Show me" for the step "Meet variant definitions" */
  'tours.getting-started-variants.step.meet-definitions.show-me.4.callout.documents':
    'Documents with this variant',
  /** Label of a part of Studio, in beat 4 of "Show me" for the step "Meet variant definitions" */
  'tours.getting-started-variants.step.meet-definitions.show-me.4.callout.actions':
    'Edit or delete the definition',
  /** Body of the step "Make a practice copy" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.practice-copy.body':
    'Copy a document to try variants on, so no real content changes. You delete the copy at the end.',
  /** Where to look for the step "Make a practice copy" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.practice-copy.where':
    'Any document, in the menu next to Publish.',
  /** Title of the step "Make a practice copy" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.practice-copy.title': 'Make a practice copy',
  /** Show me, beat 1 of the step "Make a practice copy" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.practice-copy.show-me.1':
    'Open the document you want to practise on.',
  /** Show me, beat 2 of the step "Make a practice copy" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.practice-copy.show-me.2': 'Open the menu next to Publish.',
  /** Show me, beat 3 of the step "Make a practice copy" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.practice-copy.show-me.3':
    'Select Duplicate. Studio opens a copy of the document.',
  /** Show me, beat 4 of the step "Make a practice copy" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.practice-copy.show-me.4':
    'Start the title with “ZZ Tour”. The copy is then easy to find, and to delete at the end.',
  /** Body of the step "Publish the variant" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.publish-variant.body':
    'Select Publish. Only this variant is published. The Default does not change.',
  /** Where to look for the step "Publish the variant" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.publish-variant.where':
    'Publish, at the bottom of the document.',
  /** Title of the step "Publish the variant" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.publish-variant.title': 'Publish the variant',
  /** Show me, beat 1 of the step "Publish the variant" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.publish-variant.show-me.1':
    'Select Publish. Only this variant is published. The Default does not change.',
  /** Body of the step "Select the variant in a document" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.select-variant.body':
    'Open a document. In the document header, open the variant menu and select your variant.',
  /** Where to look for the step "Select the variant in a document" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.select-variant.where':
    'The variant menu in the document header.',
  /** Title of the step "Select the variant in a document" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.select-variant.title': 'Select the variant in a document',
  /** Show me, beat 1 of the step "Select the variant in a document" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.select-variant.show-me.1': 'Open your practice document.',
  /** Show me, beat 2 of the step "Select the variant in a document" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.select-variant.show-me.2':
    'The document header has two pickers. Variant is who sees the content. Version is when it goes live.',
  /** Label of a part of Studio, in beat 2 of "Show me" for the step "Select the variant in a document" */
  'tours.getting-started-variants.step.select-variant.show-me.2.callout.variant':
    'Variant: who sees it',
  /** Label of a part of Studio, in beat 2 of "Show me" for the step "Select the variant in a document" */
  'tours.getting-started-variants.step.select-variant.show-me.2.callout.version':
    'Version: when it goes live',
  /** Show me, beat 3 of the step "Select the variant in a document" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.select-variant.show-me.3': 'Open the Variant menu.',
  /** Show me, beat 4 of the step "Select the variant in a document" in the Content Variants getting started guide */
  'tours.getting-started-variants.step.select-variant.show-me.4':
    'Pick the definition you made. The whole studio now shows that variant.',
  /** Title of the getting started guide for Content Variants, shown in the Tours menu and the guide panel */
  'tours.getting-started-variants.title': 'Getting started with Content Variants',
  /** Guide panel button that closes the panel and keeps the progress */
  'tours.guide.action.close': 'Close',
  /** Guide panel button that ticks a step that Studio cannot check by itself */
  'tours.guide.action.mark-done': 'Mark as done',
  /** Button that walks the person through the current step of a guide */
  'tours.guide.action.show-me': 'Show me',
  /** Guide panel button that skips the current step */
  'tours.guide.action.skip-step': 'Skip step',
  /** Guide panel button that clears the progress and starts the guide again */
  'tours.guide.action.start-over': 'Start over',
  /** Guide panel text shown when every step that is not optional is done or skipped */
  'tours.guide.complete': 'All done. You can close this guide.',
  /** Small label above the title of a guide in the guide panel */
  'tours.guide.label': 'Guide',
  /** Label on a guide step that does not count towards finishing the guide */
  'tours.guide.optional': 'Optional',
  /** Guide panel text with how many steps are done */
  'tours.guide.progress': '{{done}} of {{total}} done',
  /** Accessible label of the tick of a guide step that is done */
  'tours.guide.step.done': 'Done',
  /** Accessible label of the tick of a guide step that is not done yet */
  'tours.guide.step.open': 'Not done',
  /** Accessible label of the tick of a guide step that was skipped */
  'tours.guide.step.skipped': 'Skipped',
  /** Guide panel line that says where in Studio to look for the current step */
  'tours.guide.where': 'Where: {{where}}',
  /** Description of the Studio tour about the regrouped navbar */
  'tours.navbar-regrouped.description': 'Tools are on the left, things you do are on the right.',
  /** Body of the tour step on the navbar search and new document buttons */
  'tours.navbar-regrouped.step.actions.body':
    'Search and new document sit here, next to the perspective menu: what you do is on the right.',
  /** Where search and new document used to be, shown as "Before:" in the tour */
  'tours.navbar-regrouped.step.actions.previously':
    'Search and new document sat on the left, next to the workspace.',
  /** Title of the tour step on the navbar search and new document buttons */
  'tours.navbar-regrouped.step.actions.title': 'Search and create, on the right',
  /** Body of the tour step on the navbar perspective menu */
  'tours.navbar-regrouped.step.perspective.body':
    'Published, Drafts and every release are in one list. Links to releases and variant definitions, and New release and New variant definition, stay at its foot.',
  /** What the navbar used to show next to the perspective menu, shown as "Before:" in the tour */
  'tours.navbar-regrouped.step.perspective.previously':
    'The variant had its own pill in the navbar.',
  /** Title of the tour step on the navbar perspective menu */
  'tours.navbar-regrouped.step.perspective.title': 'The perspective menu',
  /** Body of the tour step on the navbar tools */
  'tours.navbar-regrouped.step.tools.body':
    'Your tools sit next to the workspace, so the middle of the navbar stays clear.',
  /** Where the navbar tools used to be, shown as "Before:" in the tour */
  'tours.navbar-regrouped.step.tools.previously': 'The tools sat in the middle of the navbar.',
  /** Title of the tour step on the navbar tools */
  'tours.navbar-regrouped.step.tools.title': 'Tools moved to the left',
  /** Title of the Studio tour about the regrouped navbar */
  'tours.navbar-regrouped.title': 'The navbar, regrouped',
  'tours.runner.action.back': 'Back',
  /** Tour card button that closes a tour with nothing on screen to show */
  'tours.runner.action.close': 'Close',
  /** Tour card button on the last step that ends the tour */
  'tours.runner.action.done': 'Done',
  /** Tour card button that goes to the next step */
  'tours.runner.action.next': 'Next',
  /** Tour card button that ends the tour early */
  'tours.runner.action.skip': 'Skip',
  /** Shown when a tour is started but none of the parts it points at are on screen */
  'tours.runner.nothing-on-screen':
    'The part of Studio this tour shows is not on screen right now. Go there and try again.',
  /** One line on a tour step that says where something used to be. `previously` is that line. */
  'tours.runner.previously': 'Before: {{previously}}',
  /** Step counter on the tour card, for example "2 of 3" */
  'tours.runner.step-count': '{{current}} of {{total}}',
  /** Description of the tour of the document header with variants */
  'tours.variants-document-header.description':
    'Where to pick a variant, a version and a release when you edit a document.',
  /** Body of the first step of the document header tour */
  'tours.variants-document-header.step.navigation.body':
    'This row shows which version of the document you are editing.',
  /** Where the version chips used to be, on the first step of the document header tour */
  'tours.variants-document-header.step.navigation.previously':
    'Each version had its own chip in this row.',
  /** Title of the first step of the document header tour */
  'tours.variants-document-header.step.navigation.title': 'The document header has a new layout',
  /** Body of the releases menu step of the document header tour */
  'tours.variants-document-header.step.releases-menu.body':
    'Open this menu to see the releases this document is in. Pick one to edit its version.',
  /** Where releases used to be, on the releases menu step of the document header tour */
  'tours.variants-document-header.step.releases-menu.previously':
    'Each release had its own chip in the row.',
  /** Title of the releases menu step of the document header tour */
  'tours.variants-document-header.step.releases-menu.title': 'Releases are in this menu',
  /** Body of the variants menu step of the document header tour */
  'tours.variants-document-header.step.variants-menu.body':
    'Open this menu to switch between the default document and its variants.',
  /** Title of the variants menu step of the document header tour */
  'tours.variants-document-header.step.variants-menu.title': 'Pick a variant here',
  /** Title of the tour of the document header with variants */
  'tours.variants-document-header.title': 'Pick a variant in the document header',
  /** Description of the tour of the navbar perspective pickers with variants */
  'tours.variants-navbar-perspective.description':
    'How to choose the variant and the release you see across Studio.',
  /** Body of the releases step of the navbar tour */
  'tours.variants-navbar-perspective.step.releases-menu.body':
    'Pick a release here to see and edit its versions.',
  /** Where the releases picker used to be, on the releases step of the navbar tour */
  'tours.variants-navbar-perspective.step.releases-menu.previously':
    'Releases had one pill, with its own button for the Releases tool.',
  /** Title of the releases step of the navbar tour */
  'tours.variants-navbar-perspective.step.releases-menu.title': 'Choose a release',
  /** Body of the variants step of the navbar tour */
  'tours.variants-navbar-perspective.step.variants-menu.body':
    'Pick a variant here to see its content across Studio.',
  /** Title of the variants step of the navbar tour */
  'tours.variants-navbar-perspective.step.variants-menu.title':
    'Choose a variant for all of Studio',
  /** Title of the tour of the navbar perspective pickers with variants */
  'tours.variants-navbar-perspective.title': 'See a variant across Studio',

  /** Accessibility label for the breadcrumb menu */
  'tree-editing-dialog.breadcrumbs.menu': 'Breadcrumb menu',
  /** Title placeholder for search input in array of objects */
  'tree-editing-dialog.search-placeholder': 'Search',
  /** Menu aria label for the search menu */
  'tree-editing-dialog.search.menu-label': 'Search menu',
  /** Title label for when no search results are found on the tree of objects */
  'tree-editing-dialog.search.no-results-title': 'No results found',
  /** Label to close the sidebar */
  'tree-editing-dialog.sidebar.action.close': 'Close sidebar',
  /** Collapse label the menu item in the sidebar  */
  'tree-editing-dialog.sidebar.action.collapse': 'Collapse',
  /** Label to close the dialog */
  'tree-editing-dialog.sidebar.action.done': 'Done',
  /** Exapnd label the menu item in the sidebar  */
  'tree-editing-dialog.sidebar.action.expand': 'Expand',
  /** Label to open the sidebar */
  'tree-editing-dialog.sidebar.action.open': 'Open sidebar',
  /** Label for action to claim a project created through unauthenticated provisioning */
  'user-menu.action.claim-project': 'Claim this project',
  /** Label for the button showed after trial ended */
  'user-menu.action.free-trial-finished': 'Upgrade from free',
  /** Label for button showing the free trial days left */
  'user-menu.action.free-trial_one': '{{count}} day left in trial',
  'user-menu.action.free-trial_other': '{{count}} days left in trial',
  /** Label for action to invite members to the current sanity project */
  'user-menu.action.invite-members': 'Invite members',
  /** Accessibility label for action to invite members to the current sanity project */
  'user-menu.action.invite-members-aria-label': 'Invite members',
  /** Label for action to manage the current sanity project */
  'user-menu.action.manage-project': 'Manage project',
  /** Accessibility label for the action to manage the current project */
  'user-menu.action.manage-project-aria-label': 'Manage project',
  /** Tooltip helper text when portable text annotation is disabled for empty block*/
  'user-menu.action.portable-text.annotation-disabled_empty-block':
    'Cannot apply {{name}} to empty block',
  /** Tooltip helper text when portable text annotation is disabled for multiple blocks */
  'user-menu.action.portable-text.annotation-disabled_multiple-blocks':
    'Cannot apply {{name}} to multiple blocks',
  /** Label for action to sign out of the current sanity project */
  'user-menu.action.sign-out': 'Sign out',
  /** Title for appearance section for the current studio (dark / light / system scheme) */
  'user-menu.appearance-title': 'Appearance',
  /** Label for close menu button for user menu */
  'user-menu.close-menu': 'Close menu',
  /** Description for using the "dark theme" in the appearance user menu */
  'user-menu.color-scheme.dark-description': 'Use dark appearance',
  /** Title for using the "dark theme" in the appearance user menu */
  'user-menu.color-scheme.dark-title': 'Dark',
  /** Description for using the "light theme" in the appearance user menu */
  'user-menu.color-scheme.light-description': 'Use light appearance',
  /** Title for using the "light theme" in the appearance user menu */
  'user-menu.color-scheme.light-title': 'Light',
  /** Description for using "system apparence" in the appearance user menu */
  'user-menu.color-scheme.system-description': 'Use system appearance',
  /** Title for using system apparence in the appearance user menu */
  'user-menu.color-scheme.system-title': 'System',
  /** Title for locale section for the current studio */
  'user-menu.locale-title': 'Language',
  /** Label for tooltip to show which provider the currently logged in user is using */
  'user-menu.login-provider': 'Signed in with {{providerTitle}}',
  /** Label for open menu button for user menu */
  'user-menu.open-menu': 'Open menu',

  /** Placeholder of every search field that filters variant definitions: the Variants overview and the variant creation form's picker */
  'variants.definitions.search.placeholder': 'Search variant definitions…',
  /** In a list of variant definitions, the heading above the ones the document has a version in, with how many */
  'variants.definitions.section.of-document': 'Variants of this document ({{count}})',
  /** In a list of variant definitions, the heading above the ones the document has no version in yet */
  'variants.definitions.section.other': 'Other variants',
  /** Label for other users' agent bundle versions */
  'version.agent-bundle.agent-changes': 'Agent changes',
  /** Label for the current user's agent bundle versions */
  'version.agent-bundle.proposed-changes': 'Proposed changes',

  /**
   * Label for action to add a workspace (currently a developer-oriented action, as this will
   * lead to the documentation on workspace configuration)
   */
  'workspaces.action.add-workspace': 'Add workspace',
  /**
   * Label for action to choose a different workspace, in the case where you are not logged in,
   * have selected a workspace, and are faced with the authentication options for the selected
   * workspace. In other words, label for the action shown when you have reconsidered which
   * workspace to authenticate in.
   */
  'workspaces.action.choose-another-workspace': 'Choose another workspace',
  /** Label for title to switch workspace before workspaces are listed */
  'workspaces.action.switch-workspace': 'Switch workspace',
  /** Label for heading that indicates that you can choose your workspace */
  'workspaces.choose-your-workspace-label': 'Choose your workspace',
  /** Label for the workspace menu */
  'workspaces.select-workspace-aria-label': 'Select workspace',
  /** Button label for opening the workspace switcher */
  'workspaces.select-workspace-label': 'Select workspace',
  /** Tooltip for the workspace menu */
  'workspaces.select-workspace-tooltip': 'Select workspace',
  /** Title for Workplaces dropdown menu */
  'workspaces.title': 'Workspaces',
})

/**
 * The i18n resource keys for the studio.
 *
 * @alpha
 * @hidden
 */
export type StudioLocaleResourceKeys = keyof typeof studioLocaleStrings
