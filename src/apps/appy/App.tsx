import { useEffect, useState } from 'react'

type Info = { app: string; version: string; mocked: boolean }

export function App() {
  const [info, setInfo] = useState<Info | null>(null)

  useEffect(() => {
    fetch('/appy/api/info').then((r) => r.json()).then(setInfo)
  }, [])

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 640, margin: '40px auto', padding: '0 16px' }}>
      <h1>App Y（認証なし・別 base）</h1>
      <p style={{ color: '#6b7280' }}>App X とは別のパスプレフィックス（/appy）で配信。</p>
      <section style={{ marginTop: 24 }}>
        <h2>/appy/api/info</h2>
        <pre style={{ background: '#f3f4f6', padding: 12, borderRadius: 8 }}>
          {info ? JSON.stringify(info, null, 2) : 'loading...'}
        </pre>
      </section>
    </div>
  )
}
