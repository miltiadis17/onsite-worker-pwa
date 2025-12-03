import { useQuery } from '@tanstack/react-query';
import { materialsApi } from '@/lib/api';
import { db } from '@/lib/offline/db';
import { Material } from '@/types/material';
import { useOnlineStatus } from './useOnlineStatus';

/**
 * useMaterials Hook
 *
 * Get all materials with cache-first strategy.
 * Materials rarely change, so we use longer cache times.
 */

export function useMaterials() {
  const isOnline = useOnlineStatus();

  return useQuery({
    queryKey: ['materials'],
    queryFn: async () => {
      // 1. Load from cache first
      const cachedMaterials = await db.materials.toArray();

      console.log(`📦 Loaded ${cachedMaterials.length} materials from cache`);

      // 2. If online, fetch fresh data
      if (isOnline) {
        try {
          const { data: freshMaterials } = await materialsApi.getAll();
          console.log(`🌐 Fetched ${freshMaterials.length} materials from API`);

          // 3. Update cache
          await db.materials.clear(); // Clear old data
          await db.materials.bulkAdd(freshMaterials);
          console.log('✅ Materials cache updated');

          return freshMaterials;
        } catch (error) {
          console.warn('Failed to fetch materials, using cache:', error);
          return cachedMaterials;
        }
      }

      // Offline - return cached data
      return cachedMaterials;
    },
    staleTime: 24 * 60 * 60 * 1000, // 24 hours (materials rarely change)
    gcTime: 7 * 24 * 60 * 60 * 1000, // 7 days
    refetchOnWindowFocus: false, // Don't refetch on focus (stable data)
    refetchOnReconnect: true, // Do refetch on reconnect
  });
}

/**
 * useMaterial Hook
 *
 * Get a single material by ID.
 */

export function useMaterial(materialId: string | null) {
  const { data: materials } = useMaterials();

  const material = materials?.find((m) => m.id === materialId) || null;

  return {
    data: material,
    isLoading: !materials,
  };
}

/**
 * useMaterialsByIds Hook
 *
 * Get multiple materials by their IDs.
 * Useful for report material lists.
 */

export function useMaterialsByIds(materialIds: string[]) {
  const { data: allMaterials, ...rest } = useMaterials();

  const materials =
    allMaterials?.filter((m) => materialIds.includes(m.id)) || [];

  return {
    data: materials,
    ...rest,
  };
}

/**
 * useMaterialsLookup Hook
 *
 * Returns a lookup map for quick material access by ID.
 * Useful for displaying material names in reports.
 */

export function useMaterialsLookup() {
  const { data: materials, ...rest } = useMaterials();

  const lookup = new Map<string, Material>();

  materials?.forEach((material) => {
    lookup.set(material.id, material);
  });

  return {
    lookup,
    getMaterial: (id: string) => lookup.get(id),
    getMaterialName: (id: string) => lookup.get(id)?.name || 'Unknown',
    getMaterialUnit: (id: string) => lookup.get(id)?.unit || '',
    ...rest,
  };
}

/**
 * useMaterialSearch Hook
 *
 * Search materials by name.
 */

export function useMaterialSearch(searchQuery: string) {
  const { data: allMaterials, ...rest } = useMaterials();

  const query = searchQuery.toLowerCase().trim();

  const filteredMaterials = query
    ? allMaterials?.filter((material) =>
        material.name.toLowerCase().includes(query)
      )
    : allMaterials;

  return {
    data: filteredMaterials || [],
    ...rest,
  };
}

/**
 * useMaterialsGrouped Hook
 *
 * Get materials grouped by category (if category field exists).
 * For now, returns all materials as single group.
 */

export function useMaterialsGrouped() {
  const { data: materials, ...rest } = useMaterials();

  // Group materials by first letter for easier browsing
  const grouped = new Map<string, Material[]>();

  materials?.forEach((material) => {
    const firstLetter = material.name[0].toUpperCase();
    const existing = grouped.get(firstLetter) || [];
    grouped.set(firstLetter, [...existing, material]);
  });

  // Convert to sorted array
  const groupedArray = Array.from(grouped.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([letter, items]) => ({
      letter,
      materials: items.sort((a, b) => a.name.localeCompare(b.name)),
    }));

  return {
    data: groupedArray,
    ...rest,
  };
}
