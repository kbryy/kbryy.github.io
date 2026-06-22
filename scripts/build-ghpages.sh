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

# 各アプリをルート直下の base でビルド（ghpages mode = MSW をサブパススコープで起動）
APP=appx VITE_BASE_URL="/appx/" pnpm exec vite build --mode ghpages
APP=appy VITE_BASE_URL="/appy/" pnpm exec vite build --mode ghpages
STORYBOOK_BASE_PATH="/storybook/" pnpm exec storybook build -o storybook-static

mkdir -p deploy-out
cp -r portal/. deploy-out/                               # ポータル（index.html）
mkdir -p deploy-out/appx && cp -r dist/appx/. deploy-out/appx/
mkdir -p deploy-out/appy && cp -r dist/appy/. deploy-out/appy/
mkdir -p deploy-out/storybook && cp -r storybook-static/. deploy-out/storybook/

# SPA フォールバック（vite dev の proxy bypass の静的等価物）。
# GH Pages は未マッチパスに 404.html を「URLそのまま」で返すので、
# 認証アプリ(appx)の index.html をそのまま 404.html にすれば、
# authorize / login-redirect への遷移時に appx が正しいURLで起動する。
# （フォールバックが要るのは認証/ルーティングのある appx だけ。
#   複数の認証アプリを載せる場合は、ここをパス判定で振り分ける必要がある）
cp deploy-out/appx/index.html deploy-out/404.html

echo "done -> deploy-out/ (サブドメインのルート直下に配信する)"
