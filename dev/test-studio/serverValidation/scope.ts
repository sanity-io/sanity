/**
 * The documents that get stamps, as in the filter in `sanity.blueprint.json`. The dataset is shared
 * and has more than 30,000 other species, so only those in the 1,000-document release are included.
 */
export const STAMPED_DOCUMENTS_FILTER = `(
  _type == "serverValidatedArticle" ||
  (_type == "species" && string::startsWith(_id, "versions.r0IWxZEkm."))
)`
