import { useEffect, useState } from 'react'
import { db } from '@data/db'
import { liveQuery } from 'dexie'

export function useOutboxCount() {
  const [count, setCount] = useState<number>(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const sub = liveQuery(() => db.outbox.count()).subscribe({
      next: (c) => { setCount(c); setLoading(false) },
      error: () => { setLoading(false) },
    })
    return () => sub.unsubscribe()
  }, [])

  return { count, loading }
}

