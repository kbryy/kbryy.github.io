import React from 'react'
import ReactDOM from 'react-dom/client'
import { App } from './App'
import { startWorker } from '../../shared/msw/browser'
import { ensureAuth, handleAuthorizeLanding } from '../../shared/mockAuth'

async function boot() {
  // 1) authorize に着地していたら IdP 代役として redirect_uri に折り返す（描画しない）
  if (handleAuthorizeLanding()) return

  // 2) MSW 起動（ghpages モードでは base 配下スコープ）
  await startWorker()

  // 3) 認証保証（未認証なら authorize へ遷移。login-redirect なら token 交換）
  const authed = await ensureAuth()
  if (!authed) return

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
}

boot()
