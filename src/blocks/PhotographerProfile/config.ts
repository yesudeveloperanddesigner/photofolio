import type { Block } from 'payload'

import { imageSource } from '@/fields/imageSource'

export const PhotographerProfile: Block = {
  slug: 'photographerProfile',
  interfaceName: 'PhotographerProfileBlock',
  labels: {
    singular: 'About / Profile',
    plural: 'About / Profile',
  },
  fields: [
    {
      name: 'eyebrow',
      type: 'text',
      defaultValue: 'About',
      admin: {
        description: 'Small label above the heading (optional).',
      },
    },
    {
      name: 'heading',
      type: 'text',
      admin: {
        description: 'Main heading.',
      },
      required: true,
    },
    {
      name: 'bio',
      type: 'textarea',
      admin: {
        description: 'Your about text (1-2 paragraphs).',
      },
    },
    {
      name: 'images',
      type: 'array',
      admin: {
        description:
          'Add your photos here. Click "Add Image" to upload/select each photo for the About section.',
        initCollapsed: false,
      },
      fields: [imageSource({ name: 'image', required: true })],
      labels: {
        singular: 'Image',
        plural: 'Images',
      },
    },
    {
      name: 'photos',
      type: 'relationship',
      relationTo: 'photos',
      hasMany: true,
      admin: {
        description:
          'Advanced (optional): pick photos from the Photos library instead of adding images above.',
      },
    },
  ],
}
