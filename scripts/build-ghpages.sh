#!/usr/bin/env bash
# GH Pages 用フルビルド: 複数アプリ(別base) + Storybook を 1つの deploy-out に集約。
#   ./scripts/build-ghpages.sh [repo-name]
set -euo pipefail
cd "$(dirname "$0")/.."

REPO="${1:-gh-pages-multi-demo}"
echo "repo prefix: /$REPO"

rm -rf dist deploy-out storybook-static

APP=appx VITE_BASE_URL="/$REPO/appx/" pnpm exec vite build --mode ghpages
APP=appy VITE_BASE_URL="/$REPO/appy/" pnpm exec vite build --mode ghpages
STORYBOOK_BASE_PATH="/$REPO/storybook/" pnpm exec storybook build -o storybook-static

mkdir -p deploy-out
cp -r portal/. deploy-out/
mkdir -p deploy-out/appx && cp -r dist/appx/. deploy-out/appx/
mkdir -p deploy-out/appy && cp -r dist/appy/. deploy-out/appy/
mkdir -p deploy-out/storybook && cp -r storybook-static/. deploy-out/storybook/

# SPA フォールバック（vite dev の proxy bypass の静的等価物）。
# GH Pages は未マッチパスに 404.html を「URLそのまま」で返すので、
# 認証アプリ(appx)の index.html をそのまま 404.html にすれば、
# authorize / login-redirect への遷移時に appx が正しいURLで起動する。
# （index.html 側に特別なスクリプトは不要。フォールバックが要るのは認証のある appx だけ）
cp deploy-out/appx/index.html deploy-out/404.html

echo "done -> deploy-out (serve so that /$REPO/ maps to deploy-out)"
