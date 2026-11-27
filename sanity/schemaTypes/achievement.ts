import {orderRankField, orderRankOrdering} from '@sanity/orderable-document-list'
import {defineField, defineType} from 'sanity'

export const achievementType = defineType({
  name: 'achievement',
  title: 'Achievement',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      description: 'The award or placement shown in bold on the card.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      description: 'Event or organizer logo.',
    }),
    defineField({
      name: 'detail',
      title: 'Detail',
      type: 'text',
      rows: 3,
      description: 'Start with the event name. Add any further award details in a new paragraph.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'link',
      title: 'Link',
      type: 'url',
      description: 'A link to the project, announcement, or coverage.',
      validation: (rule) => rule.uri({scheme: ['http', 'https']}),
    }),
    defineField({
      name: 'project',
      title: 'Project name',
      type: 'string',
      description: 'Optional label in the corner of the card.',
    }),
    orderRankField({type: 'achievement'}),
  ],
  orderings: [orderRankOrdering],
  preview: {
    select: {title: 'detail', subtitle: 'title', media: 'image'},
  },
})
