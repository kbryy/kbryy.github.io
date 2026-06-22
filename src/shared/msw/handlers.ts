import { http, HttpResponse } from 'msw'

// 実アプリの構成を汎用名で再現したモックハンドラ。
// - OIDC discovery / token（リダイレクト認証）
// - /g/hoge … base 配下の外（クロスネームスペース）にある API（別ネームスペースの一例）
// - /appx/api/*, /appy/api/* … 各アプリの API
export const handlers = [
  http.get('/auth/v1/.well-known/openid-configuration', () => {
    const origin = window.location.origin + '/'
    return HttpResponse.json({
      issuer: origin + 'auth',
      authorization_endpoint: origin + 'auth/v1/connect/authorize',
      token_endpoint: origin + 'auth/v1/connect/token',
    })
  }),
  http.post('/auth/v1/connect/token', () =>
    HttpResponse.json({
      access_token: 'mock-access-token',
      token_type: 'Bearer',
      expires_in: 3600,
    }),
  ),

  // クロスネームスペース API（base 配下の外）。SW スコープが /repo/appx/ でも
  // 「アプリのページが出す fetch」なので傍受できることを示すための再現。
  http.get('/g/hoge', () =>
    HttpResponse.json({
      namespace: 'g',
      message: 'cross-namespace fetch intercepted by MSW',
      items: ['alpha', 'bravo', 'charlie'],
    }),
  ),

  http.get('/appx/api/me', () =>
    HttpResponse.json({ userId: 'mock-user', name: 'モック太郎', role: 'admin' }),
  ),
  http.get('/appy/api/info', () =>
    HttpResponse.json({ app: 'appy', version: '1.0.0', mocked: true }),
  ),
]
