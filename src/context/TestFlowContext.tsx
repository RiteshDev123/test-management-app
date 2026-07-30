import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { QuestionFormValues, Test } from '@/types'

export interface DraftQuestion extends QuestionFormValues {
  localId: string
  serverId?: string
}

interface TestFlowContextValue {
  activeTest: Test | null
  draftQuestions: DraftQuestion[]
  setActiveTest: (test: Test | null) => void
  setDraftQuestions: (questions: DraftQuestion[]) => void
  upsertDraftQuestion: (question: DraftQuestion) => void
  removeDraftQuestion: (localId: string) => void
  clearFlow: () => void
}

const TestFlowContext = createContext<TestFlowContextValue | null>(null)

export function TestFlowProvider({ children }: { children: ReactNode }) {
  const [activeTest, setActiveTest] = useState<Test | null>(null)
  const [draftQuestions, setDraftQuestions] = useState<DraftQuestion[]>([])

  const upsertDraftQuestion = useCallback((question: DraftQuestion) => {
    setDraftQuestions((prev) => {
      const index = prev.findIndex((q) => q.localId === question.localId)
      if (index === -1) return [...prev, question]
      const next = [...prev]
      next[index] = question
      return next
    })
  }, [])

  const removeDraftQuestion = useCallback((localId: string) => {
    setDraftQuestions((prev) => prev.filter((q) => q.localId !== localId))
  }, [])

  const clearFlow = useCallback(() => {
    setActiveTest(null)
    setDraftQuestions([])
  }, [])

  const value = useMemo(
    () => ({
      activeTest,
      draftQuestions,
      setActiveTest,
      setDraftQuestions,
      upsertDraftQuestion,
      removeDraftQuestion,
      clearFlow,
    }),
    [
      activeTest,
      draftQuestions,
      upsertDraftQuestion,
      removeDraftQuestion,
      clearFlow,
    ],
  )

  return (
    <TestFlowContext.Provider value={value}>{children}</TestFlowContext.Provider>
  )
}

export function useTestFlow(): TestFlowContextValue {
  const ctx = useContext(TestFlowContext)
  if (!ctx) {
    throw new Error('useTestFlow must be used within TestFlowProvider')
  }
  return ctx
}
