import { getSiteUrl } from './authUrl'

// 実アプリの OIDC リダイレクト認証を汎用名で最小再現したもの。
//  1. 未認証 → discovery を引いて authorization_endpoint へ「画面遷移」
//  2. authorize に着地 → IdP の代役として code を付けて redirect_uri に戻す
//     （GH Pages では authorize/login-redirect への遷移を 404.html が拾ってアプリ起動）
//  3. login-redirect → code を token に交換（fetch=MSW傍受）→ ホームへ
const TOKEN_KEY = 'demo_access_token'

// authorize への着地を処理する（実アプリの認証 setup のフォールバック相当）。
// MSW 起動前に呼ぶ（navigation はワーカーで止められないため）。
export function handleAuthorizeLanding(): boolean {
  const { pathname, searchParams } = new URL(window.location.href)
  if (pathname.endsWith('/auth/v1/connect/authorize')) {
    const redirectUri = searchParams.get('redirect_uri') ?? getSiteUrl() + '/login-redirect'
    const state = searchParams.get('state') ?? ''
    window.location.replace(`${redirectUri}?code=mock-code&state=${encodeURIComponent(state)}`)
    return true
  }
  return false
}

// 認証を保証する。返り値 false = 画面遷移中（描画しない）。
export async function ensureAuth(): Promise<boolean> {
  const { pathname, searchParams } = new URL(window.location.href)

  // login-redirect: code → token 交換
  if (pathname.endsWith('/login-redirect')) {
    const code = searchParams.get('code')
    if (code) {
      const res = await fetch('/auth/v1/connect/token', {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ grant_type: 'authorization_code', code }),
      })
      const json = (await res.json()) as { access_token: string }
      sessionStorage.setItem(TOKEN_KEY, json.access_token)
      window.location.replace(getSiteUrl() + '/')
      return false
    }
  }

  if (sessionStorage.getItem(TOKEN_KEY)) return true

  // 未認証 → discovery → authorize へ遷移
  const disc = (await (
    await fetch('/auth/v1/.well-known/openid-configuration')
  ).json()) as { authorization_endpoint: string }
  const url = new URL(disc.authorization_endpoint)
  url.searchParams.set('redirect_uri', getSiteUrl() + '/login-redirect')
  url.searchParams.set('state', 'demo-state')
  window.location.assign(url.toString())
  return false
}

export const getToken = () => sessionStorage.getItem(TOKEN_KEY)
