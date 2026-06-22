# gh-pages-multi-demo

1つの GitHub Pages サイトに、**別 base の複数アプリ**（うち1つは MSW でモックした **OIDC リダイレクト認証**つき）と **Storybook（+MSW）** を共存させる検証用サンプル。

```
https://<user>.github.io/gh-pages-multi-demo/            ← ポータル
https://<user>.github.io/gh-pages-multi-demo/appx/       ← App X（認証あり / /g/hoge も叩く）
https://<user>.github.io/gh-pages-multi-demo/appy/       ← App Y（認証なし・別 base）
https://<user>.github.io/gh-pages-multi-demo/storybook/  ← Storybook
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
pnpm build:ghpages              # repo 名は既定 gh-pages-multi-demo
pnpm build:ghpages <repo-name>  # repo 名を変える場合
```

内部では各アプリを個別にビルドしている:

```sh
APP=appx VITE_BASE_URL=/<repo>/appx/ vite build --mode ghpages
APP=appy VITE_BASE_URL=/<repo>/appy/ vite build --mode ghpages
STORYBOOK_BASE_PATH=/<repo>/storybook/ storybook build
```

## デプロイ

`main` ブランチに push すると GitHub Actions（`.github/workflows/deploy.yml`）が
`scripts/build-ghpages.sh` を実行して GitHub Pages にデプロイする。

### 初回セットアップ

1. GitHub でリポジトリを作成して push
2. Settings → Pages → Source を **GitHub Actions** に変更
3. workflow が green になれば URL が表示される

## 構成のポイント

### ① base path（`ghpages` mode）

- アプリ: `vite.config.ts` が `process.env.APP` で対象アプリを root にし、`VITE_BASE_URL` を base にする
- 各種 gh-pages 専用挙動は **`import.meta.env.MODE === "ghpages"`** で出し分ける
  （boolean フラグではなく vite mode。`import.meta.env.DEV` は serve/build の2値しか持たず、
  「gh-pages ビルド」と「本番ビルド」を区別できないため mode を使う）
- router の basename 等も `import.meta.env.BASE_URL` 追従にする

### ② MSW Service Worker のスコープ

Service Worker のスコープは配置ディレクトリ配下に限られる。`ghpages` mode では:

```ts
worker.start({ serviceWorker: { url: import.meta.env.BASE_URL + "mockServiceWorker.js" } })
```

として SW を `/<repo>/<app>/` 配下に置く。
ハンドラの宛先（`/auth/v1/...`・`/g/hoge` などサブパスの外）も、
**「アプリのページが出す fetch」なら宛先パスに関わらず SW が傍受できる**ため問題なくモックされる。

### ③ リダイレクト認証 + 404.html フォールバック

OIDC リダイレクト認証は authorize への「画面遷移」を伴う。静的配信では proxy が無いので:

- discovery が返す `authorization_endpoint` を **base 配下**に寄せる（`/<repo>/<app>/` 配下にする）
- `404.html` を **認証アプリ（appx）の index.html のコピー**にする。GH Pages は未マッチパスに
  404.html を **URL そのまま**で返すので、authorize / login-redirect に着地するとアプリが
  正しい URL で起動し、`src/shared/mockAuth.ts` のフォールバックが redirect_uri へ折り返す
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
