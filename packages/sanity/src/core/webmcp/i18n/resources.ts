/**
 * Defined locale strings for WebMCP, in US English. Only for people: names, descriptions and
 * messages meant for agents stay in English, in the code.
 *
 * @internal
 */
const webmcpLocaleStrings = {
  /** The tooltip of a disabled action, when nothing has been typed in a new document yet */
  'action.no-document': 'This document has no content yet',
  /** The tooltip of a disabled action, when it cannot change the version of the document on screen */
  'action.not-editable': 'This cannot change the version you are viewing',
  /** The title of the message when an action did nothing, followed by the reason */
  'action.result-blocked': '“{{capability}}” did not run',
  /** The title of the message after an action has finished */
  'action.result-completed': '“{{capability}}” is done',
  /** The title of the message when the user has to finish the action, followed by what to do */
  'action.result-needs-user': '“{{capability}}” needs you to finish it',
  /** The title of the message when an action failed after it may have changed something */
  'action.result-unknown': '“{{capability}}” failed and may have changed something',
  /** The link in the message about a change by an agent, when the document has no title */
  'agent-change.open-document': 'Open document',
  /** The title of the message shown after a browser agent used a capability that can change something */
  'agent-change.title': 'An agent ran “{{capability}}”',
  /** The label of the document in the confirmation dialog */
  'confirmation.document': 'Document',
  /** The text of the confirmation dialog when a browser agent asks */
  'confirmation.from-agent':
    'A browser agent wants to run this. Check the details before you confirm.',
  /** The text of the confirmation dialog when the user started it themselves */
  'confirmation.from-user': 'Check the details before you confirm.',
  /** An input value that is an empty text */
  'confirmation.value-empty': 'Empty',
  /** An input value that is false */
  'confirmation.value-no': 'No',
  /** An input value that is true */
  'confirmation.value-yes': 'Yes',
  /** The label of the document version in the confirmation dialog, such as a draft or a release */
  'confirmation.version': 'Version',
  /** The message in the input form when fields have problems. Each field shows its own */
  'input.invalid-fields': 'Some fields need your attention',
  /** The title of the message when the input form of an action cannot be shown */
  'input.unavailable': 'The form for “{{capability}}” could not be opened',
}

/**
 * @alpha
 */
export type WebmcpLocaleResourceKeys = keyof typeof webmcpLocaleStrings

export default webmcpLocaleStrings
