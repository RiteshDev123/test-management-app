import { apiClient, request } from './client'
import type { Subject, SubTopic, Topic } from '@/types'

export async function getSubjects(): Promise<Subject[]> {
  return request<Subject[]>(apiClient.get('/subjects'))
}

export async function getTopicsBySubject(subjectId: string): Promise<Topic[]> {
  return request<Topic[]>(apiClient.get(`/topics/subject/${subjectId}`))
}

export async function getSubTopicsByTopic(topicId: string): Promise<SubTopic[]> {
  return request<SubTopic[]>(apiClient.get(`/sub-topics/topic/${topicId}`))
}

export async function getSubTopicsByTopics(topicIds: string[]): Promise<SubTopic[]> {
  return request<SubTopic[]>(
    apiClient.post('/sub-topics/multi-topics', { topicIds }),
  )
}
