import { db } from './db';
import { Material } from '@/types/material';

/**
 * Cache materials catalog from API to IndexedDB
 * @param materials - Array of materials to cache
 * @returns Promise with the number of materials cached
 */
export async function cacheMaterials(materials: Material[]): Promise<number> {
  try {
    await db.materials.bulkPut(materials);
    return materials.length;
  } catch (error) {
    console.error('Error caching materials:', error);
    throw new Error('Failed to cache materials');
  }
}

/**
 * Get all cached materials from IndexedDB
 * @returns Promise with array of all materials
 */
export async function getCachedMaterials(): Promise<Material[]> {
  try {
    return await db.materials.toArray();
  } catch (error) {
    console.error('Error fetching cached materials:', error);
    throw new Error('Failed to fetch cached materials');
  }
}

/**
 * Get a specific material by ID from IndexedDB
 * @param id - Material ID
 * @returns Promise with the material or undefined if not found
 */
export async function getCachedMaterialById(
  id: string
): Promise<Material | undefined> {
  try {
    return await db.materials.get(id);
  } catch (error) {
    console.error(`Error fetching material ${id}:`, error);
    throw new Error('Failed to fetch material');
  }
}

/**
 * Search materials by name (case-insensitive partial match)
 * @param query - Search query string
 * @returns Promise with array of matching materials
 */
export async function searchMaterialsByName(query: string): Promise<Material[]> {
  try {
    const lowerQuery = query.toLowerCase();
    return await db.materials
      .filter((material) => material.name.toLowerCase().includes(lowerQuery))
      .toArray();
  } catch (error) {
    console.error('Error searching materials:', error);
    throw new Error('Failed to search materials');
  }
}

/**
 * Get materials by their IDs
 * Useful for bulk retrieval when building reports
 * @param ids - Array of material IDs
 * @returns Promise with array of materials found
 */
export async function getMaterialsByIds(ids: string[]): Promise<Material[]> {
  try {
    return await db.materials.bulkGet(ids).then((results) =>
      results.filter((m): m is Material => m !== undefined)
    );
  } catch (error) {
    console.error('Error fetching materials by IDs:', error);
    throw new Error('Failed to fetch materials by IDs');
  }
}

/**
 * Add a single material to the cache
 * @param material - Material to add
 * @returns Promise that resolves when material is added
 */
export async function addMaterial(material: Material): Promise<void> {
  try {
    await db.materials.put(material);
  } catch (error) {
    console.error('Error adding material:', error);
    throw new Error('Failed to add material');
  }
}

/**
 * Update a material in the cache
 * @param id - Material ID
 * @param updates - Partial material object with fields to update
 * @returns Promise with the updated material or undefined if not found
 */
export async function updateMaterial(
  id: string,
  updates: Partial<Omit<Material, 'id'>>
): Promise<Material | undefined> {
  try {
    const material = await db.materials.get(id);
    if (!material) {
      return undefined;
    }

    const updatedMaterial: Material = {
      ...material,
      ...updates,
    };

    await db.materials.put(updatedMaterial);
    return updatedMaterial;
  } catch (error) {
    console.error(`Error updating material ${id}:`, error);
    throw new Error('Failed to update material');
  }
}

/**
 * Delete a material from IndexedDB
 * @param id - Material ID
 * @returns Promise that resolves when the material is deleted
 */
export async function deleteMaterial(id: string): Promise<void> {
  try {
    await db.materials.delete(id);
  } catch (error) {
    console.error(`Error deleting material ${id}:`, error);
    throw new Error('Failed to delete material');
  }
}

/**
 * Clear all cached materials from IndexedDB
 * @returns Promise that resolves when all materials are cleared
 */
export async function clearMaterialsCache(): Promise<void> {
  try {
    await db.materials.clear();
  } catch (error) {
    console.error('Error clearing materials cache:', error);
    throw new Error('Failed to clear materials cache');
  }
}

/**
 * Get the total count of cached materials
 * @returns Promise with the count of materials
 */
export async function getMaterialsCount(): Promise<number> {
  try {
    return await db.materials.count();
  } catch (error) {
    console.error('Error counting materials:', error);
    throw new Error('Failed to count materials');
  }
}

/**
 * Check if materials catalog is cached
 * @returns Promise with boolean indicating if any materials are cached
 */
export async function hasCachedMaterials(): Promise<boolean> {
  try {
    const count = await db.materials.count();
    return count > 0;
  } catch (error) {
    console.error('Error checking cached materials:', error);
    return false;
  }
}
