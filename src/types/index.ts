export type TestType = 'chapterwise' | 'pyq' | 'mock'
export type Difficulty = 'easy' | 'medium' | 'hard'
export type TestStatus =
  | 'draft'
  | 'live'
  | 'scheduled'
  | 'unpublished'
  | 'expired'
  | null

export interface User {
  id?: string | number
  name?: string
  userId?: string
  email?: string
  role?: string
  [key: string]: unknown
}

export interface LoginPayload {
  userId: string
  password: string
}

export interface LoginResponse {
  token: string
  user: User
}

export interface Subject {
  id: string
  name: string
}

export interface Topic {
  id: string
  name: string
  subject_id?: string
}

export interface SubTopic {
  id: string
  name: string
  topic_id?: string
}

export interface Test {
  id: string
  name: string
  type: TestType | string
  subject: string
  topics: string[] | null
  sub_topics: string[] | null
  questions: string[] | null
  correct_marks: number
  wrong_marks: number
  unattempt_marks: number
  difficulty: Difficulty | string
  total_marks: number
  total_time: number
  total_questions: number
  status: TestStatus | string
  created_at?: string
  updated_at?: string | null
  scheduled_date?: string | null
  expiry_date?: string | null
  [key: string]: unknown
}

export interface CreateTestPayload {
  name: string
  type: TestType | string
  subject: string
  topics: string[]
  sub_topics: string[]
  correct_marks: number
  wrong_marks: number
  unattempt_marks: number
  difficulty: Difficulty | string
  total_time: number
  total_marks: number
  total_questions: number
  status?: Exclude<TestStatus, null> | string
}

export interface UpdateTestPayload {
  name?: string
  type?: TestType | string
  subject?: string
  topics?: string[]
  sub_topics?: string[]
  questions?: string[]
  correct_marks?: number
  wrong_marks?: number
  unattempt_marks?: number
  difficulty?: Difficulty | string
  total_time?: number
  total_marks?: number
  total_questions?: number
  status?: Exclude<TestStatus, null> | string
  scheduled_date?: string | null
  expiry_date?: string | null
}

export type CorrectOption = 'option1' | 'option2' | 'option3' | 'option4'

export interface QuestionPayload {
  type: 'mcq'
  question: string
  option1: string
  option2: string
  option3: string
  option4: string
  correct_option: CorrectOption
  subject: string
  test_id: string
  explanation?: string
  difficulty?: Difficulty | string
  topic?: string
  sub_topic?: string
  media_url?: string
}

export interface Question {
  id: string
  type: 'mcq' | string
  question: string
  option1: string
  option2: string
  option3: string
  option4: string
  correct_option: CorrectOption
  subject?: string
  test_id?: string
  explanation?: string
  difficulty?: Difficulty | string
  topic?: string
  sub_topic?: string
  media_url?: string
  created_at?: string
}

export interface QuestionFormValues {
  question: string
  option1: string
  option2: string
  option3: string
  option4: string
  correct_option: CorrectOption
  explanation: string
  difficulty: Difficulty | ''
  topic: string
  sub_topic: string
  media_url: string
}

export interface ApiValidationError {
  type?: string
  msg?: string
  message?: string
  path?: string
  location?: string
  value?: unknown
}

export interface ApiResponse<T> {
  success?: boolean
  status?: string
  message?: string
  data: T
  errors?: ApiValidationError[]
}

export interface SelectOption {
  value: string
  label: string
}
