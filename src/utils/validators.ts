import { z } from 'zod'

export const loginSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  password: z.string().min(1, 'Password is required'),
})

export type LoginFormValues = z.infer<typeof loginSchema>

export const testFormSchema = z.object({
  name: z.string().min(1, 'Test name is required'),
  type: z.enum(['chapterwise', 'pyq', 'mock']),
  subject: z.string().min(1, 'Subject is required'),
  topics: z.array(z.string()).min(1, 'Select at least one topic'),
  sub_topics: z.array(z.string()).min(1, 'Select at least one sub-topic'),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  correct_marks: z.number(),
  wrong_marks: z.number(),
  unattempt_marks: z.number(),
  total_time: z.number().min(1, 'Duration is required'),
  total_questions: z.number().min(1, 'Number of questions is required'),
  total_marks: z.number().min(1, 'Total marks is required'),
})

export type TestFormValues = z.infer<typeof testFormSchema>

export const questionFormSchema = z.object({
  question: z.string().min(1, 'Question text is required'),
  option1: z.string().min(1, 'Option 1 is required'),
  option2: z.string().min(1, 'Option 2 is required'),
  option3: z.string().min(1, 'Option 3 is required'),
  option4: z.string().min(1, 'Option 4 is required'),
  correct_option: z.enum(['option1', 'option2', 'option3', 'option4']),
  explanation: z.string(),
  difficulty: z.enum(['easy', 'medium', 'hard', '']),
  topic: z.string(),
  sub_topic: z.string(),
  media_url: z
    .string()
    .refine((val) => !val || /^https?:\/\//i.test(val), 'Enter a valid URL'),
})

export type QuestionSchemaValues = z.infer<typeof questionFormSchema>
