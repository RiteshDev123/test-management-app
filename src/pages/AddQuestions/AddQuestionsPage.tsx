import { useEffect, useMemo, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react'
import { AppLayout } from '@/components/layout'
import { QuestionNav, TestSummaryCard } from '@/components/test'
import {
  Alert,
  Button,
  Input,
  PageLoader,
  Select,
  Textarea,
} from '@/components/ui'
import {
  bulkCreateQuestions,
  fetchQuestionsBulk,
  getTestById,
  getTopicsBySubject,
  getSubTopicsByTopics,
  updateTest,
  getSubjects,
} from '@/api'
import {
  useTestFlow,
  type DraftQuestion,
} from '@/context/TestFlowContext'
import type { CorrectOption, QuestionPayload, SelectOption, Subject } from '@/types'
import { DIFFICULTY_OPTIONS, ROUTES } from '@/utils/constants'
import {
  buildPath,
  getErrorMessage,
  normalizeDifficulty,
  resolveCatalogId,
} from '@/utils/helpers'
import {
  questionFormSchema,
  type QuestionSchemaValues,
} from '@/utils/validators'

function createEmptyQuestion(): DraftQuestion {
  return {
    localId: crypto.randomUUID(),
    question: '',
    option1: '',
    option2: '',
    option3: '',
    option4: '',
    correct_option: 'option1',
    explanation: '',
    difficulty: '',
    topic: '',
    sub_topic: '',
    media_url: '',
  }
}

export function AddQuestionsPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const {
    activeTest,
    draftQuestions,
    setActiveTest,
    setDraftQuestions,
    upsertDraftQuestion,
    removeDraftQuestion,
  } = useTestFlow()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [activeLocalId, setActiveLocalId] = useState('')
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [topicOptions, setTopicOptions] = useState<SelectOption[]>([])
  const [subTopicOptions, setSubTopicOptions] = useState<SelectOption[]>([])

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    getValues,
    formState: { errors },
  } = useForm<QuestionSchemaValues>({
    resolver: zodResolver(questionFormSchema),
    defaultValues: createEmptyQuestion(),
  })

  const selectedTopic = watch('topic')

  useEffect(() => {
    const boot = async () => {
      setLoading(true)
      setError('')
      try {
        const test = await getTestById(id)
        setActiveTest(test)

        let questions: DraftQuestion[] = draftQuestions
        if (!questions.length && test.questions?.length) {
          const fetched = await fetchQuestionsBulk(test.questions)
          questions = fetched.map((q) => ({
            localId: q.id,
            serverId: q.id,
            question: q.question,
            option1: q.option1,
            option2: q.option2,
            option3: q.option3,
            option4: q.option4,
            correct_option: q.correct_option,
            explanation: q.explanation || '',
            difficulty: q.difficulty
              ? normalizeDifficulty(q.difficulty)
              : '',
            topic: q.topic || '',
            sub_topic: q.sub_topic || '',
            media_url: q.media_url || '',
          }))
        }

        if (!questions.length) {
          questions = [createEmptyQuestion()]
        }

        setDraftQuestions(questions)
        setActiveLocalId(questions[0].localId)
        reset(questions[0])

        const subjectsList = await getSubjects()
        setSubjects(subjectsList)

        const matched =
          resolveCatalogId(String(test.subject || ''), subjectsList) || ''

        if (matched) {
          const topics = await getTopicsBySubject(matched)
          setTopicOptions(topics.map((t) => ({ value: t.id, label: t.name })))
        }
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load questions'))
      } finally {
        setLoading(false)
      }
    }

    void boot()
    // intentionally run once per test id
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  useEffect(() => {
    if (!selectedTopic) {
      setSubTopicOptions([])
      return
    }
    let cancelled = false
    const load = async () => {
      try {
        const data = await getSubTopicsByTopics([selectedTopic])
        if (!cancelled) {
          setSubTopicOptions(data.map((s) => ({ value: s.id, label: s.name })))
        }
      } catch {
        if (!cancelled) setSubTopicOptions([])
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [selectedTopic])

  const activeIndex = useMemo(
    () => draftQuestions.findIndex((q) => q.localId === activeLocalId),
    [draftQuestions, activeLocalId],
  )

  const persistCurrent = (values: QuestionSchemaValues) => {
    if (!activeLocalId) return
    upsertDraftQuestion({
      ...values,
      localId: activeLocalId,
      serverId: draftQuestions.find((q) => q.localId === activeLocalId)?.serverId,
      difficulty: values.difficulty || '',
      explanation: values.explanation || '',
      topic: values.topic || '',
      sub_topic: values.sub_topic || '',
      media_url: values.media_url || '',
    })
  }

  const switchQuestion = (nextId: string) => {
    // Soft-save current form without blocking on validation
    persistCurrent(getValues())
    const next = draftQuestions.find((q) => q.localId === nextId)
    if (!next) return
    setActiveLocalId(nextId)
    reset(next)
  }

  const addAnother = () => {
    persistCurrent(getValues())
    const currentValues = getValues()
    const next = createEmptyQuestion()
    setDraftQuestions([
      ...draftQuestions.map((q) =>
        q.localId === activeLocalId
          ? { ...q, ...currentValues, localId: activeLocalId, serverId: q.serverId }
          : q,
      ),
      next,
    ])
    setActiveLocalId(next.localId)
    reset(next)
  }

  const deleteCurrent = () => {
    if (draftQuestions.length <= 1) {
      setError('At least one question is required')
      return
    }
    const remaining = draftQuestions.filter((q) => q.localId !== activeLocalId)
    removeDraftQuestion(activeLocalId)
    setDraftQuestions(remaining)
    setActiveLocalId(remaining[0].localId)
    reset(remaining[0])
  }

  const saveAndContinue = handleSubmit(async (values) => {
    if (!activeTest) return
    persistCurrent(values)

    const allQuestions = draftQuestions.map((q) =>
      q.localId === activeLocalId ? { ...q, ...values } : q,
    )

    const incomplete = allQuestions.some(
      (q) =>
        !q.question.trim() ||
        !q.option1.trim() ||
        !q.option2.trim() ||
        !q.option3.trim() ||
        !q.option4.trim(),
    )
    if (incomplete) {
      setError('Please complete all questions before continuing')
      return
    }

    setSaving(true)
    setError('')
    try {
      const subjectId = resolveCatalogId(String(activeTest.subject || ''), subjects)
      if (!subjectId) {
        throw new Error('Could not resolve subject for these questions')
      }

      // Only bulk-create brand-new questions. Keep existing server IDs to avoid duplicates.
      const existingIds = allQuestions
        .map((q) => q.serverId)
        .filter(Boolean) as string[]
      const newQuestions = allQuestions.filter((q) => !q.serverId)

      let createdIds: string[] = []
      if (newQuestions.length) {
        const payload: QuestionPayload[] = newQuestions.map((q) => {
          const item: QuestionPayload = {
            type: 'mcq',
            question: q.question.trim(),
            option1: q.option1.trim(),
            option2: q.option2.trim(),
            option3: q.option3.trim(),
            option4: q.option4.trim(),
            correct_option: q.correct_option as CorrectOption,
            subject: subjectId,
            test_id: id,
          }

          if (q.explanation?.trim()) item.explanation = q.explanation.trim()
          if (q.difficulty) item.difficulty = normalizeDifficulty(q.difficulty)
          if (q.media_url?.trim()) item.media_url = q.media_url.trim()

          return item
        })

        const created = await bulkCreateQuestions(payload)
        createdIds = created.map((q) => q.id)
        if (createdIds.length !== newQuestions.length) {
          throw new Error('Some questions were not created. Please try again.')
        }
      }

      let createdIndex = 0
      const merged = allQuestions.map((q) => {
        if (q.serverId) {
          return { ...q, localId: q.serverId }
        }
        const serverId = createdIds[createdIndex++]
        return { ...q, serverId, localId: serverId || q.localId }
      })

      const questionIds = merged
        .map((q) => q.serverId || q.localId)
        .filter(Boolean)

      if (!questionIds.length) {
        throw new Error('Questions were not created. Please try again.')
      }

      // Preserve previously attached IDs that are still present + newly created ones
      const finalIds = Array.from(new Set([...existingIds, ...questionIds]))

      const updated = await updateTest(id, {
        questions: finalIds,
        total_questions: finalIds.length,
        total_marks:
          finalIds.length * Number(activeTest.correct_marks || 0) ||
          activeTest.total_marks,
      })

      setActiveTest({
        ...updated,
        subject: activeTest.subject,
        topics: activeTest.topics,
        sub_topics: activeTest.sub_topics,
      })
      setDraftQuestions(merged)
      navigate(buildPath(ROUTES.PREVIEW, id))
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save questions'))
    } finally {
      setSaving(false)
    }
  })

  if (loading || !activeTest) {
    return (
      <AppLayout breadcrumbs={['Test Creation', 'Add Questions']}>
        <PageLoader label="Loading question editor..." />
      </AppLayout>
    )
  }

  const navItems = draftQuestions.map((q, index) => ({
    id: q.localId,
    label: `Question ${index + 1}`,
    completed: Boolean(
      q.question && q.option1 && q.option2 && q.option3 && q.option4,
    ),
  }))

  return (
    <AppLayout
      breadcrumbs={['Test Creation', 'Create Test', 'Add Questions']}
      aside={
        <QuestionNav
          total={draftQuestions.length}
          items={navItems}
          activeId={activeLocalId}
          onSelect={(nextId) => switchQuestion(nextId)}
        />
      }
      actions={
        <Button onClick={() => void saveAndContinue()} loading={saving}>
          Save & Continue
        </Button>
      }
    >
      <TestSummaryCard
        test={activeTest}
        onEdit={() => navigate(buildPath(ROUTES.EDIT_TEST, id))}
      />

      {error ? <Alert type="error">{error}</Alert> : null}

      <form className="panel question-editor" onSubmit={(e) => e.preventDefault()}>
        <div className="question-editor__head">
          <h2>
            Question {Math.max(activeIndex, 0) + 1}/{draftQuestions.length}
          </h2>
          <div className="row-actions">
            <Button type="button" variant="outline" size="sm" onClick={addAnother}>
              <Plus size={16} /> MCQ
            </Button>
            <button type="button" className="link-btn link-btn--danger" onClick={deleteCurrent}>
              Delete Question
            </button>
          </div>
        </div>

        <Textarea
          label="Question"
          placeholder="Type here"
          rows={5}
          error={errors.question?.message}
          {...register('question')}
        />

        <div className="options-block">
          <h3>Type the options below</h3>
          {(['option1', 'option2', 'option3', 'option4'] as const).map((key, index) => (
            <div key={key} className="option-row">
              <Controller
                control={control}
                name="correct_option"
                render={({ field }) => (
                  <label className="radio radio--compact">
                    <input
                      type="radio"
                      checked={field.value === key}
                      onChange={() => field.onChange(key)}
                    />
                    <span className="radio__mark" />
                    <span className="sr-only">Mark option {index + 1} correct</span>
                  </label>
                )}
              />
              <Input
                placeholder="Type Option here"
                error={errors[key]?.message}
                {...register(key)}
              />
            </div>
          ))}
        </div>

        <Textarea
          label="Add Solution"
          placeholder="Type here"
          rows={4}
          {...register('explanation')}
        />

        <Input
          label="Media URL (optional)"
          placeholder="https://..."
          error={errors.media_url?.message}
          {...register('media_url')}
        />

        <div className="question-settings">
          <h3>Question settings</h3>
          <div className="form-grid form-grid--three">
            <Controller
              control={control}
              name="difficulty"
              render={({ field }) => (
                <Select
                  label="Level of Difficulty"
                  options={DIFFICULTY_OPTIONS.map((d) => ({
                    value: d.value,
                    label: d.label,
                  }))}
                  value={field.value || ''}
                  onChange={field.onChange}
                  placeholder="Select from Drop-down"
                />
              )}
            />
            <Controller
              control={control}
              name="topic"
              render={({ field }) => (
                <Select
                  label="Topic"
                  options={topicOptions}
                  value={field.value || ''}
                  onChange={field.onChange}
                  placeholder="Select from Drop-down"
                />
              )}
            />
            <Controller
              control={control}
              name="sub_topic"
              render={({ field }) => (
                <Select
                  label="Sub-topic"
                  options={subTopicOptions}
                  value={field.value || ''}
                  onChange={field.onChange}
                  placeholder="Select from Drop-down"
                />
              )}
            />
          </div>
        </div>

        <div className="question-editor__nav">
          <Button
            type="button"
            variant="ghost"
            disabled={activeIndex <= 0}
            onClick={() => switchQuestion(draftQuestions[activeIndex - 1].localId)}
          >
            <ChevronLeft size={18} />
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={activeIndex >= draftQuestions.length - 1}
            onClick={() => switchQuestion(draftQuestions[activeIndex + 1].localId)}
          >
            <ChevronRight size={18} />
          </Button>
        </div>

        <div className="form-actions form-actions--spread">
          <Button
            type="button"
            variant="danger"
            onClick={() => navigate(ROUTES.DASHBOARD)}
          >
            Exit Test Creation
          </Button>
          <div className="row-actions">
            <Button type="button" variant="outline" onClick={addAnother}>
              Add Another Question
            </Button>
            <Button type="button" loading={saving} onClick={() => void saveAndContinue()}>
              Save & Continue
            </Button>
          </div>
        </div>
      </form>

      <div className="panel">
        <h3>Added Questions ({draftQuestions.length})</h3>
        <ul className="question-list">
          {draftQuestions.map((q, index) => (
            <li key={q.localId}>
              <button
                type="button"
                className={q.localId === activeLocalId ? 'is-active' : ''}
                onClick={() => switchQuestion(q.localId)}
              >
                <strong>Q{index + 1}.</strong> {q.question || 'Untitled question'}
              </button>
              <button
                type="button"
                className="icon-btn icon-btn--danger"
                onClick={() => {
                  if (q.localId === activeLocalId) deleteCurrent()
                  else {
                    const remaining = draftQuestions.filter((item) => item.localId !== q.localId)
                    if (remaining.length === 0) {
                      setError('At least one question is required')
                      return
                    }
                    setDraftQuestions(remaining)
                  }
                }}
                aria-label="Delete question"
              >
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </AppLayout>
  )
}
