import { http, HttpResponse } from 'msw'
import { apiUrl } from '../lib/api'
import type { User } from '../types'

const users: User[] = [
  { id: 1, name: '山田 太郎', email: 'taro@example.com', role: 'admin' },
  { id: 2, name: '佐藤 花子', email: 'hanako@example.com', role: 'member' },
  { id: 3, name: '鈴木 次郎', email: 'jiro@example.com', role: 'member' },
]

export const handlers = [
  http.get(apiUrl('/users'), () => HttpResponse.json(users)),
]
