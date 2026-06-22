import type { Meta, StoryObj } from '@storybook/react-vite'
import { http, HttpResponse } from 'msw'
import { App } from './App'
import { handlers } from '../../shared/msw/handlers'

// App X の「認証後」画面のストーリー。
// 実際の OIDC リダイレクト認証は画面遷移を伴うため main.tsx 側のフロー（ensureAuth）で動く。
// ここでは MSW で /appx/api/me と /g/hoge をモックし、ログイン済み状態の表示を再現する。
const meta: Meta<typeof App> = {
  component: App,
  title: 'apps/AppX',
  parameters: {
    msw: { handlers },
  },
}
export default meta

type Story = StoryObj<typeof App>

// 既定のモックデータ（モック太郎 / /g/hoge）
export const Default: Story = {}

// ストーリー単位で /appx/api/me を上書きできることを示す変種
export const OtherUser: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('/appx/api/me', () =>
          HttpResponse.json({ userId: 'u2', name: '別 花子', role: 'member' }),
        ),
        ...handlers,
      ],
    },
  },
}
