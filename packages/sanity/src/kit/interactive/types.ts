import type * as stylex from '@stylexjs/stylex'

/** Anything `stylex.props()` takes, including the dynamic styles of `stylex.create()`. */
export type StyleXArg = Parameters<typeof stylex.props>[number]
