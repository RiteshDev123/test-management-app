import { apiClient, request, requestWithMessage } from './client'
import type { CreateTestPayload, Test, UpdateTestPayload } from '@/types'

export async function getTests(): Promise<Test[]> {
  const data = await request<Test[]>(apiClient.get('/tests'))
  return Array.isArray(data) ? data : []
}

export async function getTestById(id: string): Promise<Test> {
  return request<Test>(apiClient.get(`/tests/${id}`))
}

export async function createTest(payload: CreateTestPayload): Promise<Test> {
  const { data } = await requestWithMessage<Test>(apiClient.post('/tests', payload))
  return data
}

export async function updateTest(id: string, payload: UpdateTestPayload): Promise<Test> {
  const { data } = await requestWithMessage<Test>(
    apiClient.put(`/tests/${id}`, payload),
  )
  return data
}

export async function publishTest(
  id: string,
  extra: UpdateTestPayload = {},
): Promise<Test> {
  return updateTest(id, { status: 'live', ...extra })
}

export async function deleteTest(id: string): Promise<void> {
  await request<unknown>(apiClient.delete(`/tests/${id}`))
}
