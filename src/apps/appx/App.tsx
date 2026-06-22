import { useEffect, useState } from 'react'

type Me = { userId: string; name: string; role: string }
type Hoge = { namespace: string; message: string; items: string[] }

export function App() {
  const [me, setMe] = useState<Me | null>(null)
  const [hoge, setHoge] = useState<Hoge | null>(null)

  useEffect(() => {
    // base 配下の API（/appx/api）と、base 配下の外の API（/g/hoge）の両方を叩く。
    fetch('/appx/api/me').then((r) => r.json()).then(setMe)
    fetch('/g/hoge').then((r) => r.json()).then(setHoge)
  }, [])

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 640, margin: '40px auto', padding: '0 16px' }}>
      <h1>App X（認証あり）</h1>
      <p style={{ color: '#16a34a' }}>✅ ログイン済み（モックOIDCリダイレクト認証）</p>

      <section style={{ marginTop: 24 }}>
        <h2>/appx/api/me</h2>
        <pre style={{ background: '#f3f4f6', padding: 12, borderRadius: 8 }}>
          {me ? JSON.stringify(me, null, 2) : 'loading...'}
        </pre>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>/g/hoge（base 配下の外＝クロスネームスペース）</h2>
        <pre style={{ background: '#f3f4f6', padding: 12, borderRadius: 8 }}>
          {hoge ? JSON.stringify(hoge, null, 2) : 'loading...'}
        </pre>
      </section>
    </div>
  )
}
