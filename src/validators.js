const { z } = require('zod')

const createFolderSchema = z.object({
  name: z.string().min(1, 'Folder name is required').max(100)
})

const updateFolderSchema = z.object({
  name: z.string().min(1, 'Folder name cannot be empty').max(100)
})

const createNoteSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  content: z.string().default(''),
  folderId: z.number().int().positive().optional(),
  tags: z.array(z.string().max(50)).max(10).default([])
})

const updateNoteSchema = z.object({
  title: z.string().min(1, 'Title cannot be empty').max(255).optional(),
  content: z.string().optional(),
  folderId: z.number().int().positive().nullable().optional(),
  tags: z.array(z.string().max(50)).max(10).optional()
}).refine(
  data => Object.keys(data).length > 0,
  { message: 'At least one field is required' }
)

const idParamSchema = z.coerce.number().int().positive('ID must be a positive integer')

module.exports = {
  createFolderSchema, updateFolderSchema,
  createNoteSchema, updateNoteSchema,
  idParamSchema
}
