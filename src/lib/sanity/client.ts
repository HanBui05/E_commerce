import 'server-only'
import { createClient, type SanityClient } from '@sanity/client'
import { getEnv } from '@/lib/env'

const API_VERSION = '2025-02-19'

const hostOverride = (apiHost?: string) => (apiHost ? { apiHost, useProjectHostname: false } : {})

let read: SanityClient | undefined
let write: SanityClient | undefined

export function readClient(): SanityClient {
  const env = getEnv()
  return (read ??= createClient({
    projectId: env.SANITY_PROJECT_ID,
    dataset: env.SANITY_DATASET,
    apiVersion: API_VERSION,
    token: env.SANITY_READ_TOKEN,
    useCdn: false,
    perspective: 'published',
    ...hostOverride(env.SANITY_API_HOST),
  }))
}

export function writeClient(): SanityClient {
  const env = getEnv()
  return (write ??= createClient({
    projectId: env.SANITY_PROJECT_ID,
    dataset: env.SANITY_DATASET,
    apiVersion: API_VERSION,
    token: env.SANITY_WRITE_TOKEN,
    useCdn: false,
    ...hostOverride(env.SANITY_API_HOST),
  }))
}
