import {Code, type CodeProps} from '@sanity/ui'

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
