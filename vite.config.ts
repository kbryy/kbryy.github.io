import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

// 複数アプリ（src/apps/<APP>）を、それぞれ別の base で個別ビルドする。
//   APP=appx VITE_BASE_URL=/<repo>/appx/ vite build --mode ghpages
// APP 未指定なら従来どおり（Storybook がこの config を読む際に root を奪わないため）。
export default defineConfig(({ mode }) => {
  // loadEnv の prefix を 'VITE_' に絞り、機密 env が誤って取り込まれないようにする。
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const base = env.VITE_BASE_URL ?? '/'
  const app = process.env.APP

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
