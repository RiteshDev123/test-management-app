import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AppLayout } from '@/components/layout'
import { QuestionNav, TestSummaryCard } from '@/components/test'
import {
  Alert,
  Button,
  Input,
  PageLoader,
  RadioGroup,
} from '@/components/ui'
import {
  fetchQuestionsBulk,
  getTestById,
  updateTest,
} from '@/api'
import { useTestFlow } from '@/context/TestFlowContext'
import type { Question } from '@/types'
import { LIVE_UNTIL_OPTIONS, ROUTES } from '@/utils/constants'
import {
  addDuration,
  buildPath,
  getErrorMessage,
  toIsoFromDateTime,
} from '@/utils/helpers'

export function PreviewPublishPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { activeTest, draftQuestions, setActiveTest, clearFlow } = useTestFlow()

  const [loading, setLoading] = useState(true)
  const [publishing, setPublishing] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [questions, setQuestions] = useState<Question[]>([])
  const [mode, setMode] = useState<'now' | 'schedule'>('now')
  const [liveUntil, setLiveUntil] = useState('always')
  const [scheduleDate, setScheduleDate] = useState('')
  const [scheduleTime, setScheduleTime] = useState('')
  const [endDate, setEndDate] = useState('')
  const [endTime, setEndTime] = useState('')

  useEffect(() => {
    const boot = async () => {
      setLoading(true)
      setError('')
      try {
        const test = await getTestById(id)
        setActiveTest(test)

        if (test.questions?.length) {
          const fetched = await fetchQuestionsBulk(test.questions)
          setQuestions(fetched)
        } else if (draftQuestions.length) {
          setQuestions(
            draftQuestions.map((q) => ({
              id: q.serverId || q.localId,
              type: 'mcq',
              question: q.question,
              option1: q.option1,
              option2: q.option2,
              option3: q.option3,
              option4: q.option4,
              correct_option: q.correct_option,
              explanation: q.explanation,
              difficulty: q.difficulty,
              test_id: id,
            })),
          )
        }
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load preview'))
      } finally {
        setLoading(false)
      }
    }
    void boot()
  }, [id, draftQuestions, setActiveTest])

  const navItems = useMemo(
    () =>
      questions.map((q, index) => ({
        id: q.id,
        label: `Question ${index + 1}`,
        completed: true,
      })),
    [questions],
  )

  const handleConfirm = async () => {
    if (!activeTest) return
    setPublishing(true)
    setError('')
    setSuccess('')

    try {
      const payload: {
        status: 'live' | 'scheduled'
        scheduled_date?: string
        expiry_date?: string
      } = {
        status: mode === 'schedule' ? 'scheduled' : 'live',
      }

      if (mode === 'schedule') {
        const scheduled_date = toIsoFromDateTime(scheduleDate, scheduleTime)
        if (!scheduled_date) {
          throw new Error('Please select a valid schedule date and time')
        }
        payload.scheduled_date = scheduled_date
      }

      if (liveUntil === 'custom') {
        const expiry_date = toIsoFromDateTime(endDate, endTime)
        if (!expiry_date) {
          throw new Error('Please select a valid end date and time')
        }
        payload.expiry_date = expiry_date
      } else if (liveUntil !== 'always') {
        const base = payload.scheduled_date
          ? new Date(payload.scheduled_date)
          : new Date()
        payload.expiry_date = addDuration(base, liveUntil).toISOString()
      }
      // "always" => omit expiry_date (API rejects null)

      await updateTest(id, payload)
      setSuccess(
        mode === 'schedule'
          ? 'Test scheduled successfully!'
          : 'Test published successfully!',
      )

      clearFlow()
      setTimeout(() => navigate(ROUTES.DASHBOARD), 1200)
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to publish test'))
    } finally {
      setPublishing(false)
    }
  }

  if (loading || !activeTest) {
    return (
      <AppLayout breadcrumbs={['Test Creation', 'Preview & Publish']}>
        <PageLoader label="Loading preview..." />
      </AppLayout>
    )
  }

  const isAlreadyPublished = ['live', 'scheduled'].includes(
    String(activeTest.status || '').toLowerCase(),
  )

  return (
    <AppLayout
      breadcrumbs={['Test Creation', 'Preview & Publish']}
      aside={
        <QuestionNav
          total={questions.length || activeTest.total_questions || 0}
          items={navItems}
          activeId={questions[0]?.id || ''}
          onSelect={() => undefined}
        />
      }
    >
      <div className="page-header">
        <div>
          <h1>Test creation</h1>
          <p>Review everything once, then publish or schedule the test.</p>
        </div>
      </div>

      {error ? <Alert type="error">{error}</Alert> : null}
      {success ? <Alert type="success">{success}</Alert> : null}

      <TestSummaryCard
        test={activeTest}
        showStatus
        statusLabel={`All ${questions.length || activeTest.total_questions || 0} Questions done`}
        onEdit={() => navigate(buildPath(ROUTES.EDIT_TEST, id))}
      />

      {!isAlreadyPublished ? (
        <section className="panel">
          <div className="publish-tabs">
            <button
              type="button"
              className={mode === 'now' ? 'is-active' : ''}
              onClick={() => setMode('now')}
            >
              Publish Now
            </button>
            <button
              type="button"
              className={mode === 'schedule' ? 'is-active' : ''}
              onClick={() => setMode('schedule')}
            >
              Schedule Publish
            </button>
          </div>

          {mode === 'schedule' ? (
            <div className="form-grid form-grid--two">
              <Input
                label="Select Date"
                type="date"
                value={scheduleDate}
                onChange={(e) => setScheduleDate(e.target.value)}
              />
              <Input
                label="Select Time"
                type="time"
                value={scheduleTime}
                onChange={(e) => setScheduleTime(e.target.value)}
              />
            </div>
          ) : null}

          <div className="live-until">
            <h3>Live Until</h3>
            <p>Choose how long this test should remain available on the platform.</p>
            <RadioGroup
              name="liveUntil"
              direction="grid"
              options={LIVE_UNTIL_OPTIONS.map((o) => ({
                value: o.value,
                label: o.label,
              }))}
              value={liveUntil}
              onChange={setLiveUntil}
            />
            {liveUntil === 'custom' ? (
              <div className="form-grid form-grid--two">
                <Input
                  label="Select End Date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
                <Input
                  label="Select End Time"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                />
              </div>
            ) : null}
          </div>
        </section>
      ) : (
        <Alert type="info">
          This test is already {String(activeTest.status)}. You can review questions below or edit
          the test details.
        </Alert>
      )}

      <section className="panel">
        <div className="page-header page-header--compact">
          <h2>Questions Preview</h2>
          <Button
            variant="outline"
            onClick={() => navigate(buildPath(ROUTES.ADD_QUESTIONS, id))}
          >
            Edit Questions
          </Button>
        </div>

        {questions.length === 0 ? (
          <Alert type="info">No questions found for this test yet.</Alert>
        ) : (
          <div className="preview-questions">
            {questions.map((q, index) => (
              <article key={q.id} className="preview-question">
                <h3>
                  Q{index + 1}. {q.question}
                </h3>
                <ul>
                  {(['option1', 'option2', 'option3', 'option4'] as const).map(
                    (key, optIndex) => (
                      <li
                        key={key}
                        className={q.correct_option === key ? 'is-correct' : ''}
                      >
                        <span>{String.fromCharCode(65 + optIndex)}.</span> {q[key]}
                      </li>
                    ),
                  )}
                </ul>
                {q.explanation ? (
                  <p className="preview-question__solution">
                    <strong>Solution:</strong> {q.explanation}
                  </p>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="form-actions">
        <Button variant="secondary" onClick={() => navigate(ROUTES.DASHBOARD)}>
          {isAlreadyPublished ? 'Back to Dashboard' : 'Cancel'}
        </Button>
        {!isAlreadyPublished ? (
          <Button loading={publishing} onClick={() => void handleConfirm()}>
            Confirm
          </Button>
        ) : null}
      </div>
    </AppLayout>
  )
}
