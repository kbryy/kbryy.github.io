#!/usr/bin/env bash
# GH Pages 用フルビルド（標準的なルート直下配信 = *.pages.github.io）。
# 複数アプリ(別base) + Storybook を 1つの deploy-out に集約する。
#   ./scripts/build-ghpages.sh
#
# *.pages.github.io はサブドメインのルート直下から配信されるため base に repo 名は付かない。
# 各アプリは /appx/ /appy/、Storybook は /storybook/ に配置する。
set -euo pipefail
cd "$(dirname "$0")/.."

echo "build (root serving): /appx /appy /storybook"

rm -rf dist deploy-out storybook-static

# 各アプリをビルド（base は各アプリの .env の VITE_BASE_URL から）
APP=appx pnpm exec vite build
APP=appy pnpm exec vite build
STORYBOOK_BASE_PATH="/storybook/" pnpm exec storybook build -o storybook-static

mkdir -p deploy-out
cp -r portal/. deploy-out/                               # ポータル（index.html）
mkdir -p deploy-out/appx && cp -r dist/appx/. deploy-out/appx/
mkdir -p deploy-out/appy && cp -r dist/appy/. deploy-out/appy/
mkdir -p deploy-out/storybook && cp -r storybook-static/. deploy-out/storybook/

# ルートスコープ SW（既定 /mockServiceWorker.js）。ルート直下に1つ置けば全アプリを傍受。
cp deploy-out/appx/mockServiceWorker.js deploy-out/mockServiceWorker.js
# SPA フォールバック。未マッチパス(authorize / login-redirect)を 404.html=認証アプリ(appx)の
# index で受け、起動したアプリが redirect_uri へ折り返す。
cp deploy-out/appx/index.html deploy-out/404.html

echo "done -> deploy-out/ (サブドメインのルート直下に配信する)"
