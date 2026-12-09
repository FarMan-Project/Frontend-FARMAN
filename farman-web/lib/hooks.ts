"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import { useAuth } from "@/providers/AuthProvider"
import type { Ctx } from "@/lib/services"

/** État réseau du navigateur (badge de synchronisation, R9). */
export function useOnline(): boolean {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener("online", cb)
      window.addEventListener("offline", cb)
      return () => {
        window.removeEventListener("online", cb)
        window.removeEventListener("offline", cb)
      }
    },
    () => navigator.onLine,
    () => true,
  )
}

export interface Query<T> {
  data: T | undefined
  error: Error | undefined
  loading: boolean
}

/**
 * Appelle un service avec le contexte du jeton courant.
 * Usage : `useServiceQuery((ctx) => services.batches.list(ctx), [])`.
 */
export function useServiceQuery<T>(fn: (ctx: Ctx) => Promise<T>, deps: unknown[]): Query<T> {
  const { session } = useAuth()
  const claims = session?.claims
  const [state, setState] = useState<Query<T>>({ data: undefined, error: undefined, loading: true })

  useEffect(() => {
    if (!claims) return
    let cancelled = false
    // Réinitialisation volontaire à chaque changement de dépendances.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState((s) => ({ ...s, loading: true, error: undefined }))
    fn(claims)
      .then((data) => !cancelled && setState({ data, error: undefined, loading: false }))
      .catch((error: Error) => !cancelled && setState({ data: undefined, error, loading: false }))
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [claims, ...deps])

  return state
}
