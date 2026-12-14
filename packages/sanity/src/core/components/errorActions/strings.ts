// These strings are not internationalized because `ErrorActions` is used inside
// `StudioErrorBoundary`, which is rendered outside of `LocaleProvider`.
export const strings = {
  'retry.title': 'Retry',
  'retrying.title': 'Retrying…',
  'view-error-details.title': 'View error details',
  'error-details-dialog.header': 'Error details',
  'error-details-dialog.description':
    'These technical details may be useful for developers. Copy them and share them with your development team or Sanity Support.',
  'error-details-dialog.close': 'Close',
  'error-details-dialog.close-button.aria-label': 'Close dialog',
  'error-details-dialog.serialize-failed': 'The error details could not be read.',
  'copy-error-details.title': 'Copy to clipboard',
  'copy-error-details.copied': 'Copied',
  'copy-error-details.toast.get-failed': 'Failed to get error details',
  'copy-error-details.toast.copy-failed': 'Failed to copy error details',
} as const
