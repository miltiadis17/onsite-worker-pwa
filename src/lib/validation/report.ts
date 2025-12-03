import { z } from 'zod';

/**
 * Validation schema for material usage in a report
 */
export const materialUsedSchema = z.object({
  materialId: z.string().min(1, 'Material must be selected'),
  quantity: z.number().positive('Quantity must be greater than 0'),
});

/**
 * Validation schema for creating/editing a report
 * Used in report form validation
 */
export const reportFormSchema = z.object({
  description: z
    .string()
    .min(10, 'Description must be at least 10 characters')
    .max(1000, 'Description must not exceed 1000 characters'),
  materialsUsed: z
    .array(materialUsedSchema)
    .min(0, 'Materials used is required')
    .default([]),
  photos: z
    .array(z.string().url('Each photo must be a valid URL'))
    .max(5, 'Maximum 5 photos allowed')
    .default([]),
});

/**
 * Type inference from the report form schema
 */
export type ReportFormData = z.infer<typeof reportFormSchema>;

/**
 * Validation schema for the complete Report object
 * Used for runtime validation of data from IndexedDB/API
 */
export const reportSchema = z.object({
  id: z.string(),
  jobId: z.string(),
  masterId: z.string(),
  createdAt: z.string(),
  description: z.string(),
  materialsUsed: z.array(materialUsedSchema),
  photos: z.array(z.string()),
  syncStatus: z.enum(['pending', 'synced', 'failed']),
  retryCount: z.number().int().min(0),
  updatedAt: z.number(),
});

/**
 * Type inference from the report schema
 */
export type ReportValidated = z.infer<typeof reportSchema>;
