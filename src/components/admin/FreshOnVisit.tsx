'use client'
import { useRouter } from 'next/navigation'
import { Fragment } from 'react'

/**
 * Next keeps recently visited pages alive (cacheComponents + <Activity>), so a form would come back
 * with what was typed last time. bfcacheId changes on every link/push visit but not on browser Back,
 * so forms start clean on a new visit and a draft still survives Back.
 */
export function FreshOnVisit({ children }: { children: React.ReactNode }) {
  const { bfcacheId } = useRouter()
  return <Fragment key={bfcacheId}>{children}</Fragment>
}
