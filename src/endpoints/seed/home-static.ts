import type { RequiredDataFromCollectionSlug } from 'payload'

// Fallback shown only when there is no "home" page in the database yet.
// Keep this empty so the site doesn't show demo/placeholder content.
export const homeStatic: RequiredDataFromCollectionSlug<'pages'> = {
  slug: 'home',
  _status: 'published',
  hero: {
    type: 'none',
  },
  meta: {
    description: '',
    title: '',
  },
  title: 'Home',
  layout: [],
}
