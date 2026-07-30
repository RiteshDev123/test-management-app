import { apiClient, request, requestWithMessage } from './client'
import type { Question, QuestionPayload } from '@/types'

export async function bulkCreateQuestions(
  questions: QuestionPayload[],
): Promise<Question[]> {
  const { data } = await requestWithMessage<Question[]>(
    apiClient.post('/questions/bulk', { questions }),
  )
  return Array.isArray(data) ? data : []
}

export async function fetchQuestionsBulk(questionIds: string[]): Promise<Question[]> {
  if (!questionIds.length) return []
  const data = await request<Question[]>(
    apiClient.post('/questions/fetchBulk', { question_ids: questionIds }),
  )
  return Array.isArray(data) ? data : []
}
