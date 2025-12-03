import { z } from 'zod';

/**
 * Validation schema for the Material object
 * Used for runtime validation of materials catalog data
 */
export const materialSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Material name is required'),
  unit: z.string().min(1, 'Unit is required'),
});

/**
 * Type inference from the material schema
 */
export type MaterialValidated = z.infer<typeof materialSchema>;

/**
 * Validation schema for materials array
 */
export const materialsArraySchema = z.array(materialSchema);
