import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

export const worker = setupWorker(...handlers)

export async function startWorker() {
  // ghpages モード（サブパス静的配信）時のみ SW URL を base 配下に明示する。
  // それ以外（dev/通常ビルド = base "/"）はデフォルト＝ルートスコープのままで動く。
  const ghpages = import.meta.env.MODE === 'ghpages'
  await worker.start({
    onUnhandledRequest: 'bypass',
    ...(ghpages
      ? { serviceWorker: { url: import.meta.env.BASE_URL + 'mockServiceWorker.js' } }
      : {}),
  })
}
