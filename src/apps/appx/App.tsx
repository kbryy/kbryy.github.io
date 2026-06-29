import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Link, useParams } from 'react-router-dom'

type Me = { userId: string; name: string; role: string }
type Hoge = { namespace: string; message: string; items: string[] }

function Home() {
  const [me, setMe] = useState<Me | null>(null)
  const [hoge, setHoge] = useState<Hoge | null>(null)

  useEffect(() => {
    // base 配下の API（/appx/api）と、base 配下の外の API（/g/hoge）の両方を叩く。
    fetch('/appx/api/me').then((r) => r.json()).then(setMe)
    fetch('/g/hoge').then((r) => r.json()).then(setHoge)
  }, [])

  return (
    <>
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
    </>
  )
}

function My() {
  return (
    <section style={{ marginTop: 24 }}>
      <h2>/my</h2>
      <p>個人ページ（React Router の深いルート）。直リンク/リロードでも 404→ローダー→ここに着地。</p>
    </section>
  )
}

function Detail() {
  const { id } = useParams()
  return (
    <section style={{ marginTop: 24 }}>
      <h2>/detail/{id}</h2>
      <p>
        パスパラメータ id = <code>{id}</code>。深い動的ルートも直リンクで復元できる。
      </p>
    </section>
  )
}

export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <div style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 640, margin: '40px auto', padding: '0 16px' }}>
        <h1>App X（認証あり）</h1>
        <nav style={{ display: 'flex', gap: 12, marginBottom: 8 }}>
          <Link to="/">home</Link>
          <Link to="/my">my</Link>
          <Link to="/detail/123">detail/123</Link>
        </nav>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/my" element={<My />} />
          <Route path="/detail/:id" element={<Detail />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
