import {type TagValue} from '../types'

/**
 * Options accepted when sending in-studio feedback.
 *
 * @hidden
 * @alpha
 */
export interface SendFeedbackOptions {
  /** Sentry DSN to send feedback to.
   * Format: `https://[key]@[host]/[project-id]`
   */
  dsn: string
  /** Tracks the tag schema for this feedback source. Bump when tags change. */
  feedbackVersion: string
  /** Identifies where this feedback was triggered from (e.g. 'studio-help-menu'). */
  source: string
  /**
   * The message the user is sending feedback.
   * It's mandatory as without it, Sentry will ignore the feedback upon receiving it.
   * (Mandatory Sentry field)
   */
  message: string
  /** The tags to send with the feedback. */
  extraTags?: Record<string, TagValue>
  /** The attachments to send with the feedback. */
  attachments?: {filename: string; data: Uint8Array}[]
}
