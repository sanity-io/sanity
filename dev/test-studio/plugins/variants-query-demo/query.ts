export const DEMO_API_VERSION = '2025-08-18'

export const DEMO_QUERY = `{
  "title": *[_type == "demoCoffeeLandingPage"][0].title,
  "landingPageId": *[_type == "demoCoffeeLandingPage"][0]._id,
  "products": *[_type == "demoCoffeeProduct"] | order(_createdAt asc) {
    _id,
    _originalId,
    "title": title[language == "en"][0].value,
    price,
    discount
  }
}`

/** What the tool shows of `DEMO_QUERY`: the projection details it needs are elided. */
export const DEMO_QUERY_DISPLAY = `{
  "title": *[_type == "demoCoffeeLandingPage"][0].title,
  "products": *[_type == "demoCoffeeProduct"]{title, price, discount, ...}
}`

export const DEMO_LISTEN_FILTER = `*[_type in ["demoCoffeeLandingPage", "demoCoffeeProduct"]]`

export const VARIANT_DEFINITIONS_QUERY = `*[_type == "system.variant" && _id in path("_.variants.*")] | order(_createdAt asc) {
  "variantId": name,
  "title": metadata.title,
  conditions
}`

export interface DemoProduct {
  _id: string
  _originalId?: string
  title?: string | null
  price?: number | null
  discount?: number | null
}

export interface DemoResult {
  title?: string | null
  landingPageId?: string | null
  products: DemoProduct[]
}

export interface VariantDefinition {
  variantId: string
  title?: string | null
  conditions?: Record<string, string> | null
}

export type Conditions = Record<string, string>
