import type { GlobalAfterChangeHook } from 'payload'

import { revalidatePath, revalidateTag } from 'next/cache'

export const revalidateSettings: GlobalAfterChangeHook = ({
  doc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    payload.logger.info(`Revalidating settings`)

    revalidateTag('global_settings', 'max')
    // Settings (site name, SEO title/description, favicon, social image) affect
    // the whole site, so revalidate all frontend routes.
    revalidatePath('/', 'layout')
  }

  return doc
}
