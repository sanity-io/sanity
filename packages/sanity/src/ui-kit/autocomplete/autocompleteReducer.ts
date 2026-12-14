/** @internal */
export interface AutocompleteState {
  activeValue: string | null
  focused: boolean
  query: string | null
  value: string | null
}

/** @internal */
export type AutocompleteMsg =
  | {type: 'root/blur'}
  | {type: 'root/clear'}
  | {type: 'root/escape'}
  | {type: 'root/open'; query: string | null}
  | {type: 'root/setActiveValue'; value: string | null}
  | {type: 'input/change'; query: string | null}
  | {type: 'input/focus'}
  | {type: 'value/change'; value: string | null}

/**
 * The state machine of `@sanity/ui` v4's autocomplete, without the part that tracked whether the
 * focus was in the list: the focus stays in the input, and Base UI highlights the option.
 *
 * @internal
 */
export function autocompleteReducer(
  state: AutocompleteState,
  msg: AutocompleteMsg,
): AutocompleteState {
  switch (msg.type) {
    case 'input/change':
      return {...state, activeValue: null, focused: true, query: msg.query}
    case 'input/focus':
      return {...state, focused: true}
    case 'root/blur':
    case 'root/escape':
      return {...state, activeValue: state.value || state.activeValue, focused: false, query: null}
    case 'root/clear':
      return {...state, activeValue: null, query: null, value: null}
    case 'root/open':
      return {...state, query: state.query ?? msg.query}
    case 'root/setActiveValue':
      return {...state, activeValue: msg.value}
    case 'value/change':
      return {...state, activeValue: msg.value, query: null, value: msg.value}
    default:
      return state
  }
}
