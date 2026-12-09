// Each project's workspace and the dataset it reads. The studio owns its datasets (ds-*), but none
// exist yet: until the seeds run (with the user's go), every workspace reads variants-2-0 read-only
// as a stopgap, and the stamp says so.

export const PROJECT_ID = process.env.SANITY_STUDIO_PROJECT_ID || 'ppsg7ml5'

/** Read by every workspace until its own dataset exists. Never written to by this studio. */
export const STOPGAP_DATASET = 'variants-2-0'

/** The datasets the studio will own, one per business. Created by datasets/*.mts, not yet run. */
export const OWN_DATASETS = [
  'ds-nordic-books',
  'ds-northfold',
  'ds-sanetti',
  'ds-field-level',
] as const

export function datasetLabel(dataset: string): string {
  return dataset === STOPGAP_DATASET ? `${dataset} (stopgap)` : dataset
}
