declare module 'tennis-helper' {
  export type SerializableSnapshot<TValue> =
    | { ok: true; value: TValue }
    | { ok: false; value: string; error: string }

  export type UseButtonClickLoggerOptions<TGameState = unknown> = {
    enabled?: boolean
    storageKey?: string
    maxEntries?: number
    getGameState: () => TGameState
  }

  export function useButtonClickLogger<TGameState = unknown>(
    options: UseButtonClickLoggerOptions<TGameState>,
  ): void
}
