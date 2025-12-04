/**
 * Type definitions for Background Sync API
 * @see https://wicg.github.io/background-sync/spec/
 */

interface SyncManager {
  getTags(): Promise<string[]>
  register(tag: string): Promise<void>
}

interface ServiceWorkerRegistration {
  readonly sync: SyncManager
}

interface SyncEvent extends ExtendableEvent {
  readonly tag: string
  readonly lastChance: boolean
}

interface ServiceWorkerGlobalScopeEventMap {
  sync: SyncEvent
}
