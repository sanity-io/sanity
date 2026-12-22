import {type View} from '../../../structureBuilder/types'

/** The view the document pane shows: the active one, else the first, else the form. */
export function getActiveView(
  views: View[],
  activeViewId: string | null,
): View | {type: 'form'; id?: undefined; options?: undefined} {
  return views.find((view) => view.id === activeViewId) || views[0] || {type: 'form'}
}
