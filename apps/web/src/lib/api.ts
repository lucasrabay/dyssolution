// The only file that calls the server. Everything else in the app goes through
// the functions here, so there is one place to change when a route changes.

import type { Health } from '@dyssolution/api/contract'

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(path)
  if (!res.ok) throw new Error(`${path} answered ${res.status}`)
  return (await res.json()) as T
}

export function getHealth(): Promise<Health> {
  return getJson<Health>('/api/health')
}
