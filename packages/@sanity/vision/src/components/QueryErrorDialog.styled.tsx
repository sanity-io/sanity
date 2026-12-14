import {
  Code,
  type CodeProps,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

import * as styles from './QueryErrorDialog.module.css'

type ErrorCodeProps = CodeProps & {
  /** Keep columns aligned across lines: scroll sideways instead of wrapping. */
  aligned?: boolean
}

export function ErrorCode({aligned, className, ...props}: ErrorCodeProps) {
  return (
    <Code
      {...props}
      className={[styles.errorCode, aligned ? styles.errorCodeAligned : undefined, className]
        .filter(Boolean)
        .join(' ')}
      trim
    />
  )
}
