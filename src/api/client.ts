import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { API_BASE_URL } from '@/utils/constants'
import { storage } from '@/utils/storage'
import { getErrorMessage, isApiSuccess } from '@/utils/helpers'
import type { ApiResponse } from '@/types'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
})

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = storage.getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      storage.clearAuth()
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  },
)

export async function request<T>(promise: Promise<{ data: ApiResponse<T> }>): Promise<T> {
  try {
    const { data } = await promise
    if (!isApiSuccess(data) && data.data === undefined) {
      throw new Error(data.message || 'Request failed')
    }
    return data.data
  } catch (error) {
    throw new Error(getErrorMessage(error))
  }
}

export async function requestWithMessage<T>(
  promise: Promise<{ data: ApiResponse<T> }>,
): Promise<{ data: T; message?: string }> {
  try {
    const { data } = await promise
    if (!isApiSuccess(data) && data.data === undefined) {
      throw new Error(data.message || 'Request failed')
    }
    return { data: data.data, message: data.message }
  } catch (error) {
    throw new Error(getErrorMessage(error))
  }
}
