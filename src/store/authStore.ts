import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { Master } from '@/types/master'
import { setAuthCookies, clearAuthCookies } from '@/lib/utils/cookies'

/**
 * Auth Store
 *
 * Manages current technician (master) authentication state.
 * Uses persist middleware to store in localStorage.
 */

interface AuthState {
  // Current authenticated master
  currentMaster: Master | null

  // Actions
  setMaster: (master: Master) => void
  clearMaster: () => void
  isAuthenticated: () => boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // State
      currentMaster: null,

      // Actions
      setMaster: (master: Master) => {
        set({ currentMaster: master })
        // Sync auth cookies for middleware
        setAuthCookies(master.id, master.name)
      },

      clearMaster: () => {
        set({ currentMaster: null })
        // Clear auth cookies
        clearAuthCookies()
      },

      isAuthenticated: () => {
        return get().currentMaster !== null
      },
    }),
    {
      name: 'onsite-auth', // localStorage key
      storage: createJSONStorage(() => localStorage),

      // Optional: only persist specific fields
      partialize: state => ({
        currentMaster: state.currentMaster,
      }),
    }
  )
)

// Selectors for better performance
export const selectCurrentMaster = (state: AuthState) => state.currentMaster
export const selectMasterId = (state: AuthState) =>
  state.currentMaster?.id ?? null
export const selectMasterName = (state: AuthState) =>
  state.currentMaster?.name ?? ''
export const selectIsAuthenticated = (state: AuthState) =>
  state.isAuthenticated()
