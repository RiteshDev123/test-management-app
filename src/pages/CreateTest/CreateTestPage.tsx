import { useEffect, useMemo, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate, useParams } from 'react-router-dom'
import { AppLayout } from '@/components/layout'
import {
  Alert,
  Button,
  Input,
  MultiSelect,
  NumberStepper,
  PageLoader,
  RadioGroup,
  Select,
} from '@/components/ui'
import {
  createTest,
  getSubjects,
  getSubTopicsByTopics,
  getTestById,
  getTopicsBySubject,
  updateTest,
} from '@/api'
import { useTestFlow } from '@/context/TestFlowContext'
import type { CreateTestPayload, SelectOption, Subject, Topic } from '@/types'
import { DIFFICULTY_OPTIONS, ROUTES, TEST_TYPES } from '@/utils/constants'
import {
  buildPath,
  calcTotalMarks,
  getErrorMessage,
  normalizeDifficulty,
  normalizeTestType,
  resolveCatalogName,
} from '@/utils/helpers'
import { testFormSchema, type TestFormValues } from '@/utils/validators'

const defaultValues: TestFormValues = {
  name: '',
  type: 'chapterwise',
  subject: '',
  topics: [],
  sub_topics: [],
  difficulty: 'easy',
  correct_marks: 5,
  wrong_marks: -1,
  unattempt_marks: 0,
  total_time: 60,
  total_questions: 50,
  total_marks: 250,
}

export function CreateTestPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { setActiveTest, setDraftQuestions } = useTestFlow()

  const [subjects, setSubjects] = useState<Subject[]>([])
  const [topics, setTopics] = useState<Topic[]>([])
  const [subTopicOptions, setSubTopicOptions] = useState<SelectOption[]>([])
  const [bootLoading, setBootLoading] = useState(true)
  const [saving, setSaving] = useState<'draft' | 'next' | null>(null)
  const [error, setError] = useState('')
  const [subjectNameById, setSubjectNameById] = useState<Record<string, string>>({})

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<TestFormValues>({
    resolver: zodResolver(testFormSchema),
    defaultValues,
  })

  const subject = watch('subject')
  const selectedTopics = watch('topics')
  const totalQuestions = watch('total_questions')
  const correctMarks = watch('correct_marks')
  const testType = watch('type')

  const subjectOptions = useMemo(
    () => subjects.map((s) => ({ value: s.id, label: s.name })),
    [subjects],
  )
  const topicOptions = useMemo(
    () => topics.map((t) => ({ value: t.id, label: t.name })),
    [topics],
  )
  useEffect(() => {
    const boot = async () => {
      setBootLoading(true)
      setError('')
      try {
        const subjectList = await getSubjects()
        setSubjects(subjectList)
        const map = Object.fromEntries(subjectList.map((s) => [s.id, s.name]))
        setSubjectNameById(map)

        if (id) {
          const test = await getTestById(id)
          setActiveTest(test)

          const matchedSubject =
            subjectList.find(
              (s) =>
                s.id === test.subject ||
                s.name.toLowerCase() === String(test.subject || '').toLowerCase(),
            )?.id || ''

          let topicIds: string[] = []
          if (matchedSubject) {
            const topicList = await getTopicsBySubject(matchedSubject)
            setTopics(topicList)
            const topicNames = (test.topics || []).map(String)
            topicIds = topicList
              .filter(
                (t) =>
                  topicNames.includes(t.id) ||
                  topicNames.some((n) => n.toLowerCase() === t.name.toLowerCase()),
              )
              .map((t) => t.id)

            if (topicIds.length) {
              const subs = await getSubTopicsByTopics(topicIds)
              setSubTopicOptions(subs.map((s) => ({ value: s.id, label: s.name })))
              const subNames = (test.sub_topics || []).map(String)
              const subIds = subs
                .filter(
                  (s) =>
                    subNames.includes(s.id) ||
                    subNames.some((n) => n.toLowerCase() === s.name.toLowerCase()),
                )
                .map((s) => s.id)

              reset({
                name: test.name || '',
                type: normalizeTestType(String(test.type)),
                subject: matchedSubject,
                topics: topicIds,
                sub_topics: subIds,
                difficulty: normalizeDifficulty(test.difficulty),
                correct_marks: Number(test.correct_marks ?? 5),
                wrong_marks: Number(test.wrong_marks ?? -1),
                unattempt_marks: Number(test.unattempt_marks ?? 0),
                total_time: Number(test.total_time ?? 60),
                total_questions: Number(test.total_questions ?? 1),
                total_marks: Number(test.total_marks ?? 1),
              })
              return
            }
          }

          reset({
            ...defaultValues,
            name: test.name || '',
            type: normalizeTestType(String(test.type)),
            subject: matchedSubject,
            difficulty: normalizeDifficulty(test.difficulty),
            correct_marks: Number(test.correct_marks ?? 5),
            wrong_marks: Number(test.wrong_marks ?? -1),
            unattempt_marks: Number(test.unattempt_marks ?? 0),
            total_time: Number(test.total_time ?? 60),
            total_questions: Number(test.total_questions ?? 1),
            total_marks: Number(test.total_marks ?? 1),
          })
        }
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load form data'))
      } finally {
        setBootLoading(false)
      }
    }

    void boot()
  }, [id, reset, setActiveTest])

  useEffect(() => {
    if (!subject || bootLoading) return
    let cancelled = false
    const loadTopics = async () => {
      try {
        const data = await getTopicsBySubject(subject)
        if (cancelled) return
        setTopics(data)
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, 'Failed to load topics'))
      }
    }
    void loadTopics()
    return () => {
      cancelled = true
    }
  }, [subject, bootLoading])

  useEffect(() => {
    if (!selectedTopics?.length) {
      setSubTopicOptions([])
      return
    }
    let cancelled = false
    const loadSubs = async () => {
      try {
        const data = await getSubTopicsByTopics(selectedTopics)
        if (cancelled) return
        setSubTopicOptions(data.map((s) => ({ value: s.id, label: s.name })))
        const valid = new Set(data.map((s) => s.id))
        setValue('sub_topics', (watch('sub_topics') || []).filter((subId) => valid.has(subId)))
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, 'Failed to load sub-topics'))
      }
    }
    void loadSubs()
    return () => {
      cancelled = true
    }
    // Only reload when selected topics change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTopics, setValue])

  useEffect(() => {
    const marks = calcTotalMarks(Number(totalQuestions) || 0, Number(correctMarks) || 0)
    if (marks > 0) setValue('total_marks', marks)
  }, [totalQuestions, correctMarks, setValue])

  const saveTest = async (values: TestFormValues, mode: 'draft' | 'next') => {
    setSaving(mode)
    setError('')
    try {
      const payload: CreateTestPayload = {
        name: values.name.trim(),
        type: values.type,
        subject: values.subject,
        topics: values.topics,
        sub_topics: values.sub_topics,
        correct_marks: values.correct_marks,
        wrong_marks: values.wrong_marks,
        unattempt_marks: values.unattempt_marks,
        difficulty: normalizeDifficulty(values.difficulty),
        total_time: values.total_time,
        total_marks: values.total_marks,
        total_questions: values.total_questions,
      }

      // API rejects status: null. Omit on Next; send draft explicitly for Save as Draft.
      if (mode === 'draft') {
        payload.status = 'draft'
      }

      const saved = id
        ? await updateTest(id, payload)
        : await createTest(payload)

      const topicNameMap = Object.fromEntries(topics.map((t) => [t.id, t.name]))
      const subNameMap = Object.fromEntries(
        subTopicOptions.map((s) => [s.value, s.label]),
      )

      const enriched = {
        ...saved,
        subject:
          resolveCatalogName(saved.subject, subjects) ||
          subjectNameById[values.subject] ||
          values.subject,
        topics: (saved.topics || values.topics).map(
          (item) => topicNameMap[item] || item,
        ),
        sub_topics: (saved.sub_topics || values.sub_topics).map(
          (item) => subNameMap[item] || item,
        ),
      }

      setActiveTest(enriched)
      if (!id) {
        setDraftQuestions([])
      }

      if (mode === 'draft') {
        navigate(ROUTES.DASHBOARD)
      } else {
        navigate(buildPath(ROUTES.ADD_QUESTIONS, enriched.id))
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save test'))
    } finally {
      setSaving(null)
    }
  }

  if (bootLoading) {
    return (
      <AppLayout breadcrumbs={['Test Creation', isEdit ? 'Edit Test' : 'Create Test']}>
        <PageLoader label="Loading test form..." />
      </AppLayout>
    )
  }

  return (
    <AppLayout
      breadcrumbs={[
        'Test Creation',
        isEdit ? 'Edit Test' : 'Create Test',
        testType === 'chapterwise'
          ? 'Chapter Wise'
          : testType === 'pyq'
            ? 'PYQ'
            : 'Mock Test',
      ]}
    >
      <div className="page-header">
        <div>
          <h1>{isEdit ? 'Edit Test' : 'Create Test'}</h1>
          <p>Fill in the test details. Topics update based on the selected subject.</p>
        </div>
      </div>

      {error ? <Alert type="error">{error}</Alert> : null}

      <form
        className="panel create-test-form"
        onSubmit={handleSubmit((values) => void saveTest(values, 'next'))}
        noValidate
      >
        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <div className="test-type-field">
              <span className="field__label">Test Type</span>
              <div className="segmented" role="tablist" aria-label="Test type">
                {TEST_TYPES.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    role="tab"
                    aria-selected={field.value === type.value}
                    className={`segmented__item ${field.value === type.value ? 'is-active' : ''}`}
                    onClick={() => field.onChange(type.value)}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
              {errors.type?.message ? (
                <span className="field__error">{errors.type.message}</span>
              ) : null}
            </div>
          )}
        />

        <div className="form-grid">
          <Controller
            control={control}
            name="subject"
            render={({ field }) => (
              <Select
                label="Subject"
                options={subjectOptions}
                value={field.value}
                onChange={(e) => {
                  field.onChange(e.target.value)
                  setValue('topics', [])
                  setValue('sub_topics', [])
                }}
                error={errors.subject?.message}
              />
            )}
          />

          <Input
            label="Name of Test"
            placeholder="Enter name of Test"
            error={errors.name?.message}
            {...register('name')}
          />

          <Controller
            control={control}
            name="topics"
            render={({ field }) => (
              <MultiSelect
                label="Topic"
                options={topicOptions}
                value={field.value}
                onChange={(next) => {
                  field.onChange(next)
                  setValue('sub_topics', [])
                }}
                disabled={!subject}
                error={errors.topics?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="sub_topics"
            render={({ field }) => (
              <MultiSelect
                label="Sub Topic"
                options={subTopicOptions}
                value={field.value}
                onChange={field.onChange}
                disabled={!selectedTopics?.length}
                error={errors.sub_topics?.message}
              />
            )}
          />

          <Input
            label="Duration (Minutes)"
            type="number"
            placeholder="Enter the time"
            error={errors.total_time?.message}
            {...register('total_time', { valueAsNumber: true })}
          />

          <Controller
            control={control}
            name="difficulty"
            render={({ field }) => (
              <RadioGroup
                label="Test Difficulty Level"
                name="difficulty"
                options={DIFFICULTY_OPTIONS.map((d) => ({
                  value: d.value,
                  label: d.label,
                }))}
                value={field.value}
                onChange={field.onChange}
                error={errors.difficulty?.message}
              />
            )}
          />
        </div>

        <div className="create-test-bottom">
          <div className="marking-scheme">
            <h3>Marking Scheme:</h3>
            <div className="marking-scheme__grid">
              <Controller
                control={control}
                name="wrong_marks"
                render={({ field }) => (
                  <NumberStepper
                    label="Wrong Answer"
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              <Controller
                control={control}
                name="unattempt_marks"
                render={({ field }) => (
                  <NumberStepper
                    label="Unattempted"
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              <Controller
                control={control}
                name="correct_marks"
                render={({ field }) => (
                  <NumberStepper
                    label="Correct Answer"
                    value={field.value}
                    onChange={field.onChange}
                    prefixSign
                    min={0}
                  />
                )}
              />
            </div>
          </div>

          <div className="form-grid form-grid--two create-test-bottom__counts">
            <Input
              label="No of Questions"
              type="number"
              placeholder="Ex: 50"
              error={errors.total_questions?.message}
              {...register('total_questions', { valueAsNumber: true })}
            />
            <Input
              label="Total Marks"
              type="number"
              placeholder="Ex: 250 Marks"
              error={errors.total_marks?.message}
              {...register('total_marks', { valueAsNumber: true })}
            />
          </div>
        </div>

        <div className="form-actions">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate(ROUTES.DASHBOARD)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="outline"
            loading={saving === 'draft'}
            onClick={handleSubmit((values) => void saveTest(values, 'draft'))}
          >
            Save as Draft
          </Button>
          <Button type="submit" loading={saving === 'next'}>
            Next
          </Button>
        </div>
      </form>
    </AppLayout>
  )
}
