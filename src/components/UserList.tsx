import { useEffect, useState } from 'react'
import { apiUrl } from '../lib/api'
import type { User } from '../types'

type State =
  | { status: 'loading' }
  | { status: 'success'; users: User[] }
  | { status: 'error'; message: string }

export function UserList() {
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    fetch(apiUrl('/users'))
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return (await res.json()) as User[]
      })
      .then((users) => {
        if (!cancelled) setState({ status: 'success', users })
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : 'unknown error'
          setState({ status: 'error', message })
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (state.status === 'loading') return <p>Loading...</p>
  if (state.status === 'error') return <p style={{ color: 'crimson' }}>Error: {state.message}</p>

  return (
    <ul style={{ padding: 0, listStyle: 'none' }}>
      {state.users.map((u) => (
        <li
          key={u.id}
          style={{
            padding: '12px 16px',
            border: '1px solid #ddd',
            borderRadius: 8,
            marginBottom: 8,
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>
            <strong>{u.name}</strong>
            <span style={{ color: '#666', marginLeft: 8 }}>{u.email}</span>
          </span>
          <span
            style={{
              fontSize: 12,
              padding: '2px 8px',
              borderRadius: 999,
              background: u.role === 'admin' ? '#fde68a' : '#e5e7eb',
            }}
          >
            {u.role}
          </span>
        </li>
      ))}
    </ul>
  )
}
