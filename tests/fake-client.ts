// Minimal stand-in for the parts of SanityClient that mutations.ts uses.
import type { SanityClient } from '@sanity/client'

export type Call = { op: string; id?: string; args?: unknown }

export function fakeClient(opts: { fetch?: (q: string, p: Record<string, unknown>) => unknown; commitError?: unknown } = {}) {
  const calls: Call[] = []
  const patch = (id: string) => {
    const p = {
      ifRevisionId: (rev: string) => (calls.push({ op: 'ifRevisionId', id, args: rev }), p),
      set: (v: unknown) => (calls.push({ op: 'set', id, args: v }), p),
      unset: (v: unknown) => (calls.push({ op: 'unset', id, args: v }), p),
      commit: async () => {
        if (opts.commitError) throw opts.commitError
        calls.push({ op: 'commit', id })
        return { _id: id, _rev: 'new-rev', slug: { current: 'slug-' + id } }
      },
    }
    return p
  }
  const tx = () => {
    const ops: Call[] = []
    const t = {
      patch: (id: string, fn: (p: { set: (v: unknown) => unknown; unset: (v: unknown) => unknown }) => unknown) => {
        fn({
          set: (v: unknown) => (ops.push({ op: 'tx.set', id, args: v }), {}),
          unset: (v: unknown) => (ops.push({ op: 'tx.unset', id, args: v }), {}),
        })
        return t
      },
      delete: (id: string) => (ops.push({ op: 'tx.delete', id }), t),
      create: (doc: Record<string, unknown>) => (ops.push({ op: 'tx.create', args: doc }), t),
      commit: async () => {
        calls.push(...ops, { op: 'tx.commit' })
        return {}
      },
    }
    return t
  }
  const client = {
    fetch: async (q: string, p: Record<string, unknown> = {}) => opts.fetch?.(q, p),
    patch,
    transaction: tx,
    create: async (doc: Record<string, unknown>) => {
      if (opts.commitError) throw opts.commitError
      calls.push({ op: 'create', args: doc })
      return { ...doc, _id: (doc._id as string) ?? 'new-id', _rev: 'rev-1' }
    },
    createOrReplace: async (doc: Record<string, unknown>) => (calls.push({ op: 'createOrReplace', args: doc }), { ...doc, _rev: 'rev-1' }),
    delete: async (id: string) => (calls.push({ op: 'delete', id }), {}),
  }
  return { client: client as unknown as SanityClient, calls }
}
