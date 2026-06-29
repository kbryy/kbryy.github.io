import { getSiteUrl } from './authUrl'

// 実アプリの OIDC リダイレクト認証(PKCE)を汎用名で最小再現したもの。
//  1. 未認証 → discovery を引き、PKCE(code_challenge)を付けて authorization_endpoint へ遷移
//  2. authorize に着地 → IdP の代役として code_challenge を code として redirect_uri に戻す
//     （GH Pages では 404.html ローダーが先に拾って折り返す。これは dev 用フォールバック）
//  3. login-redirect → code + code_verifier を token に交換(fetch=MSW傍受) → ホームへ
const TOKEN_KEY = 'demo_access_token'
const VERIFIER_KEY = 'demo_pkce_verifier'

function randomString(len = 48): string {
  const bytes = new Uint8Array(len)
  crypto.getRandomValues(bytes)
  return [...bytes].map((b) => ('0' + b.toString(16)).slice(-2)).join('')
}

async function sha256Base64Url(input: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
  let str = ''
  for (const b of new Uint8Array(digest)) str += String.fromCharCode(b)
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

// authorize への着地を処理する（dev 用フォールバック。MSW 起動前に呼ぶ）。
export function handleAuthorizeLanding(): boolean {
  const { pathname, searchParams } = new URL(window.location.href)
  if (pathname.endsWith('/auth/v1/connect/authorize')) {
    const redirectUri = searchParams.get('redirect_uri') ?? getSiteUrl() + '/login-redirect'
    const state = searchParams.get('state') ?? ''
    const code = searchParams.get('code_challenge') || 'mock-code'
    window.location.replace(
      `${redirectUri}?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`,
    )
    return true
  }
  return false
}

// 認証を保証する。返り値 false = 画面遷移中（描画しない）。
export async function ensureAuth(): Promise<boolean> {
  const { pathname, searchParams } = new URL(window.location.href)

  // login-redirect: code + code_verifier → token 交換
  if (pathname.endsWith('/login-redirect')) {
    const code = searchParams.get('code')
    if (code) {
      const verifier = sessionStorage.getItem(VERIFIER_KEY) ?? ''
      const res = await fetch('/auth/v1/connect/token', {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          code,
          code_verifier: verifier,
        }),
      })
      const json = (await res.json()) as { access_token: string }
      sessionStorage.setItem(TOKEN_KEY, json.access_token)
      sessionStorage.removeItem(VERIFIER_KEY)
      window.location.replace(getSiteUrl() + '/')
      return false
    }
  }

  if (sessionStorage.getItem(TOKEN_KEY)) return true

  // 未認証 → discovery → PKCE 生成 → authorize へ遷移
  const disc = (await (
    await fetch('/auth/v1/.well-known/openid-configuration')
  ).json()) as { authorization_endpoint: string }
  const verifier = randomString()
  sessionStorage.setItem(VERIFIER_KEY, verifier)
  const challenge = await sha256Base64Url(verifier)
  const url = new URL(disc.authorization_endpoint)
  url.searchParams.set('redirect_uri', getSiteUrl() + '/login-redirect')
  url.searchParams.set('state', 'demo-state')
  url.searchParams.set('code_challenge', challenge)
  url.searchParams.set('code_challenge_method', 'S256')
  window.location.assign(url.toString())
  return false
}

export const getToken = () => sessionStorage.getItem(TOKEN_KEY)
