import type { Meta, StoryObj } from '@storybook/react-vite'
import { http, HttpResponse, delay } from 'msw'
import { UserList } from './UserList'
import { handlers } from '../mocks/handlers'
import { apiUrl } from '../lib/api'

const meta: Meta<typeof UserList> = {
  component: UserList,
  title: 'components/UserList',
}

export default meta
type Story = StoryObj<typeof UserList>

export const Default: Story = {
  parameters: {
    msw: { handlers },
  },
}

export const Empty: Story = {
  parameters: {
    msw: {
      handlers: [http.get(apiUrl('/users'), () => HttpResponse.json([]))],
    },
  },
}

export const Loading: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get(apiUrl('/users'), async () => {
          await delay('infinite')
          return HttpResponse.json([])
        }),
      ],
    },
  },
}

export const ServerError: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get(apiUrl('/users'), () => new HttpResponse(null, { status: 500 })),
      ],
    },
  },
}
