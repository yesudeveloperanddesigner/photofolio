import type { Block } from 'payload'

import { imageSource } from '@/fields/imageSource'

export const ScrollGallery: Block = {
  slug: 'scrollGallery',
  interfaceName: 'ScrollGalleryBlock',
  labels: {
    singular: 'Photo Gallery',
    plural: 'Photo Galleries',
  },
  fields: [
    {
      name: 'eyebrow',
      type: 'text',
      defaultValue: 'Selected work',
      admin: {
        description: 'Small text above the heading (optional).',
      },
    },
    {
      name: 'heading',
      type: 'text',
      admin: {
        description: 'Main heading (optional).',
      },
    },
    {
      name: 'intro',
      type: 'textarea',
      admin: {
        description: 'Short intro text (optional).',
      },
    },
    {
      name: 'items',
      type: 'array',
      admin: {
        description:
          'Add your photos here. Click "Add Photo" for each image. You can upload an image or paste an image link.',
        initCollapsed: false,
      },
      fields: [
        imageSource({ name: 'image', required: true }),
        {
          name: 'caption',
          type: 'text',
          admin: {
            description: 'Photo title/caption (optional).',
          },
        },
        {
          name: 'meta',
          type: 'text',
          admin: {
            description: 'Small detail (optional), e.g. "2024 · Lisbon".',
          },
        },
      ],
      labels: {
        singular: 'Photo',
        plural: 'Photos',
      },
      minRows: 1,
    },
    {
      name: 'photos',
      type: 'relationship',
      relationTo: 'photos',
      hasMany: true,
      admin: {
        description:
          'Advanced (optional): pick photos from the Photos library instead of adding them above.',
      },
    },
    {
      name: 'gallery',
      type: 'relationship',
      admin: {
        description:
          'Advanced (optional): use a saved Gallery from the Library. Leave empty if you added photos above.',
      },
      relationTo: 'galleries',
    },
  ],
}
