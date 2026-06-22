# gh-pages-multi-demo

1つの GitHub Pages サイトに、**別 base の複数アプリ**（うち1つは MSW でモックした **OIDC リダイレクト認証**つき）と **Storybook（+MSW）** を共存させる検証用サンプル。

`*.pages.github.io` のランダムサブドメイン（**ルート直下配信**）を前提とする。

```
https://<random>.pages.github.io/            ← ポータル
https://<random>.pages.github.io/appx/       ← App X（認証あり / /g/hoge も叩く）
https://<random>.pages.github.io/appy/       ← App Y（認証なし・別 base）
https://<random>.pages.github.io/storybook/  ← Storybook
```

## 前提

- [mise](https://mise.jdx.dev/) で Node / pnpm を管理（`.mise.toml`）
- mise が未導入なら `brew install mise` などで入れる

## ローカル起動

```sh
mise install              # .mise.toml の node / pnpm を入れる
pnpm install
# Service Worker は public/ に既にコミット済み。再生成したい場合のみ:
# pnpm exec msw init public/ --save

pnpm dev:appx     # App X を単独起動（base="/"）
pnpm dev:appy     # App Y を単独起動
pnpm storybook    # Storybook
```

## ビルド（GH Pages 用）

```sh
# 複数アプリ(別base) + Storybook を deploy-out に集約し、404.html も配置する
pnpm build:ghpages
```

ルート直下配信なので base に repo 名は付けない。base は各アプリの `.env`（`VITE_BASE_URL`）から読む。内部では各アプリを個別にビルドしている:

```sh
APP=appx vite build      # base は src/apps/appx/.env の VITE_BASE_URL=/appx/
APP=appy vite build      # base は src/apps/appy/.env の VITE_BASE_URL=/appy/
STORYBOOK_BASE_PATH=/storybook/ storybook build
```

## デプロイ

`main` ブランチに push すると GitHub Actions（`.github/workflows/deploy.yml`）が
`scripts/build-ghpages.sh` を実行して GitHub Pages にデプロイする。

### 初回セットアップ

1. GitHub でリポジトリを作成して push
2. Settings → Pages → Source を **GitHub Actions** に変更
3. workflow が green になれば URL が表示される

## 構成のポイント

### ① base path（`.env` 駆動）

- アプリ: `vite.config.ts` が `process.env.APP` で対象アプリを root にし、その `.env` の
  `VITE_BASE_URL` を `loadEnv` で読んで base にする（ハードコードしない）
- router の basename も `import.meta.env.BASE_URL` 追従にする（base と一致）

### ② MSW Service Worker のスコープ

ルート直下配信なので、`mockServiceWorker.js` を **サイトのルートに1つ**置けば、
SW はルートスコープ（`/`）で全アプリの fetch を傍受できる（既定の `worker.start()` のまま）。
ハンドラの宛先（`/auth/v1/...`・`/g/hoge` などアプリ base の外）も、
**「アプリのページが出す fetch」なら宛先パスに関わらず SW が傍受できる**ため問題なくモックされる。

### ③ リダイレクト認証 + 404.html フォールバック

OIDC リダイレクト認証は authorize への「画面遷移」を伴う。静的配信では proxy が無いので:

- authorize は **オリジン直下**（`/auth/v1/connect/authorize`）。ルート直下配信ではサイトが
  オリジン直下も所有するので、未マッチの authorize 遷移は `404.html` で受けられる
- `404.html` を **認証アプリ（appx）の index.html のコピー**にする。未マッチパスに 404.html を
  **URL そのまま**で返すので、authorize / login-redirect に着地するとアプリが正しい URL で
  起動し、`src/shared/mockAuth.ts` のフォールバックが redirect_uri へ折り返す
  （= vite dev の proxy bypass の静的等価物。index.html 側に特別なスクリプトは不要）

## 構成

```
src/
  shared/{authUrl.ts, mockAuth.ts, msw/{handlers,browser}.ts}  共通（認証・MSW）
  apps/appx/{index.html, main.tsx, App.tsx}   App X（認証あり）
  apps/appy/{index.html, main.tsx, App.tsx}   App Y（認証なし・別 base）
  components/UserList*, lib/api.ts, mocks/handlers.ts, types.ts  Storybook 用
scripts/build-ghpages.sh    複数アプリ + Storybook を deploy-out に集約 + 404.html
```
