import {useWorkspace} from '../studio/workspace'
import {type Template} from '../templates/types'

/**
 * @hidden
 * @beta
 */
export function useTemplates(): Template[] {
  return useWorkspace().templates
}
