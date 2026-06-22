# デプロイ手順（kbryy.github.io ユーザーサイトで動作確認）

このリポジトリを **GitHub ユーザーサイト**（ルート直下配信）にデプロイして動作確認するための手順。
ユーザーサイトは `https://<user>.github.io/` のルート直下から配信されるため、本リポジトリの
ルート直下配信構成（base が `/appx/` `/appy/` …＝repo名プレフィックス無し）がそのまま動く。

公開後の URL:

```
https://kbryy.github.io/            ← ポータル
https://kbryy.github.io/appx/       ← App X（認証あり / /g/hoge）
https://kbryy.github.io/appy/       ← App Y（認証なし・別 base）
https://kbryy.github.io/storybook/  ← Storybook
```

## 前提・注意

- **ユーザーサイトは 1 アカウントに 1 つだけ**。`kbryy.github.io` を既に持っている場合は上書きになる。
- **公開される**（誰でも閲覧可）。載せるのはこの汎用デモのみ。社内アプリ等は載せない。
- リポジトリ名は必ず **`kbryy.github.io`**（アカウント名と完全一致）。これがユーザーサイトの条件。

## 手順

### 1. GitHub 側にリポジトリを作成

`kbryy` アカウントで、名前 **`kbryy.github.io`**・**Public** の空リポジトリを作る
（README 等は入れない＝空で作る）。

GUI でも CLI でも可。CLI 例（kbryy として認証されている場合）:

```sh
gh repo create kbryy/kbryy.github.io --public
```

### 2. push

リモート `origin` は設定済み（`git@github.com:kbryy/kbryy.github.io.git`）。確認:

```sh
git remote -v        # origin が kbryy/kbryy.github.io を指していること
git push -u origin main
```

> 認証: 現在 gh は別アカウント（tf-kobari）でログインしている場合がある。
> `kbryy` の認証情報で push すること（SSH 鍵が kbryy に紐づくか / `gh auth switch` / PAT 等）。
> HTTPS にしたい場合: `git remote set-url origin https://github.com/kbryy/kbryy.github.io.git`

### 3. Pages を「GitHub Actions」に設定

リポジトリの **Settings → Pages → Build and deployment → Source** を
**「GitHub Actions」** に変更する。

（`.github/workflows/deploy.yml` が main への push で自動実行され、`deploy-out` を配信する）

### 4. 確認

- Actions タブで「Deploy to GitHub Pages」が green になるのを待つ
- `https://kbryy.github.io/` を開く → ポータル → 各リンクで App X / App Y / Storybook を確認
- App X は初回アクセスでモック OIDC リダイレクト認証が走り、`/appx/my` でログイン済み画面になる

## ローカルでの事前確認（push 前に手元で見る）

```sh
pnpm install
pnpm build:ghpages          # deploy-out/ に集約（ルート直下配信構成）

# deploy-out をルート直下として配信して確認（例: 任意の静的サーバ）
npx serve deploy-out        # → http://localhost:3000/ をルートとして開く
#   /appx/  /appy/  /storybook/ を確認
```

> 注意: ローカルの静的サーバは「未マッチパスに 404.html を返す」挙動が GitHub Pages と
> 異なる場合がある。App X の認証リダイレクト（authorize→404.html フォールバック）まで
> 厳密に確認したい場合は、`deploy-out` をルートに置き、404 時に `deploy-out/404.html` を
> 返すサーバ（GitHub Pages 相当）で開くこと。

## 仕組み（なぜユーザーサイトで動くか）

- ユーザーサイト = ルート直下配信 → base `/appx/` 等がそのまま一致
- `mockServiceWorker.js` をルート直下に配置済み → SW がルートスコープで全アプリの fetch を傍受
- authorize はオリジン直下 `/auth/v1/...`。ルート直下配信ではサイトがオリジン直下も所有するため
  `404.html`（＝認証アプリ index）で受けられる
- 詳細は `README.md`「構成のポイント」を参照
