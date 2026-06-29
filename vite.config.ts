import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

// 複数アプリ（src/apps/<APP>）を個別ビルドする。base は各アプリの .env(VITE_BASE_PATH)から。
//   APP=appx vite build
// APP 未指定なら従来どおり（Storybook がこの config を読む際に root を奪わないため）。
export default defineConfig(({ mode }) => {
  const app = process.env.APP
  // base は各アプリの .env(VITE_BASE_PATH)から読む。
  const envDir = app ? resolve(__dirname, 'src/apps', app) : process.cwd()
  const env = loadEnv(mode, envDir, 'VITE_')
  const base = env.VITE_BASE_PATH ?? '/'

  return {
    base,
    plugins: [react()],
    // app 指定時のみ、そのアプリを root にして dist/<app> に出力。
    // mockServiceWorker.js を含めるため publicDir はリポジトリ直下の public を指す。
    ...(app
      ? {
          root: resolve(__dirname, 'src/apps', app),
          publicDir: resolve(__dirname, 'public'),
          build: { outDir: resolve(__dirname, 'dist', app), emptyOutDir: true },
        }
      : {}),
  }
})
