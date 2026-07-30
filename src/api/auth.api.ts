import { apiClient, request } from './client'
import type { LoginPayload, LoginResponse, User } from '@/types'

interface RawLoginData {
  token?: string
  accessToken?: string
  access_token?: string
  user?: User
  [key: string]: unknown
}

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const data = await request<RawLoginData | LoginResponse>(
    apiClient.post('/auth/login', payload),
  )

  const token =
    (data as LoginResponse).token ||
    (data as RawLoginData).accessToken ||
    (data as RawLoginData).access_token

  if (!token) {
    throw new Error('Login succeeded but no token was returned')
  }

  const user =
    (data as LoginResponse).user ||
    ((data as RawLoginData).user as User | undefined) ||
    ({ userId: payload.userId, name: payload.userId, role: 'Admin' } as User)

  return { token, user }
}
