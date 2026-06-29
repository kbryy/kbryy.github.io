import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'

type Info = { app: string; version: string; mocked: boolean }

function Home() {
  const [info, setInfo] = useState<Info | null>(null)

  useEffect(() => {
    fetch('/appy/api/info').then((r) => r.json()).then(setInfo)
  }, [])

  return (
    <section style={{ marginTop: 24 }}>
      <h2>/appy/api/info</h2>
      <pre style={{ background: '#f3f4f6', padding: 12, borderRadius: 8 }}>
        {info ? JSON.stringify(info, null, 2) : 'loading...'}
      </pre>
    </section>
  )
}

function About() {
  return (
    <section style={{ marginTop: 24 }}>
      <h2>/about</h2>
      <p>認証なしアプリの深いルート。直リンクでも 404→ローダー→appy 起動で復元。</p>
    </section>
  )
}

export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <div style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 640, margin: '40px auto', padding: '0 16px' }}>
        <h1>App Y（認証なし・別 base）</h1>
        <p style={{ color: '#6b7280' }}>App X とは別のパスプレフィックス（/appy）で配信。</p>
        <nav style={{ display: 'flex', gap: 12, marginBottom: 8 }}>
          <Link to="/">home</Link>
          <Link to="/about">about</Link>
        </nav>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
