/**
 * Defined locale strings for WebMCP, in US English. Only for people: names, descriptions and
 * messages meant for agents stay in English, in the code.
 *
 * @internal
 */
const webmcpLocaleStrings = {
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
}

/**
 * @alpha
 */
export type WebmcpLocaleResourceKeys = keyof typeof webmcpLocaleStrings

export default webmcpLocaleStrings
