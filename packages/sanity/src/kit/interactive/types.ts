import {type StyleXStyles} from '@stylexjs/stylex'

export {type StyleXArg} from '../sx'

/** The `xstyle` prop of every kit component: StyleX styles from the caller, applied last. */
export interface XStyleProps {
  xstyle?: StyleXStyles
}
