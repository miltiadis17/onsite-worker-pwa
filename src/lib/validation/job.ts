import { z } from 'zod';

/**
 * Validation schema for updating job status
 * Used when technician changes job status (new → in_progress → completed)
 */
export const jobStatusUpdateSchema = z.object({
  status: z.enum(['new', 'in_progress', 'completed']),
});

/**
 * Type inference from job status update schema
 */
export type JobStatusUpdateData = z.infer<typeof jobStatusUpdateSchema>;

/**
 * Validation schema for the complete Job object
 * Used for runtime validation of data from IndexedDB/API
 */
export const jobSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  address: z.string(),
  customerName: z.string(),
  customerPhone: z.string().optional(),
  scheduledAt: z.string(),
  status: z.enum(['new', 'in_progress', 'completed']),
  masterId: z.string(),
  updatedAt: z.number(),
});

/**
 * Type inference from the job schema
 */
export type JobValidated = z.infer<typeof jobSchema>;
