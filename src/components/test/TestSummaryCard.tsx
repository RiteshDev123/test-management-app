import { Clock3, FileQuestion, Pencil, Trophy } from 'lucide-react'
import { Badge } from '@/components/ui'
import type { Test } from '@/types'
import {
  asStringArray,
  formatDifficulty,
  formatTestType,
  getDifficultyClass,
} from '@/utils/helpers'

interface TestSummaryCardProps {
  test: Test
  onEdit?: () => void
  showStatus?: boolean
  statusLabel?: string
}

export function TestSummaryCard({
  test,
  onEdit,
  showStatus = false,
  statusLabel,
}: TestSummaryCardProps) {
  const topics = asStringArray(test.topics)
  const subTopics = asStringArray(test.sub_topics)

  return (
    <article className="test-summary">
      {showStatus ? (
        <div className="test-summary__status">
          <span>Test created</span>
          {statusLabel ? <Badge variant="success">{statusLabel}</Badge> : null}
        </div>
      ) : null}

      <div className="test-summary__card">
        <div className="test-summary__top">
          <div className="test-summary__badges">
            <Badge variant="primary">{formatTestType(test.type)}</Badge>
            <span className={getDifficultyClass(test.difficulty)}>
              {formatDifficulty(test.difficulty)}
            </span>
          </div>
          {onEdit ? (
            <button type="button" className="icon-btn" onClick={onEdit} aria-label="Edit test">
              <Pencil size={16} />
            </button>
          ) : null}
        </div>

        <h3 className="test-summary__title">{test.name}</h3>

        <div className="test-summary__meta">
          <div>
            <span className="meta-label">Subject</span>
            <p>{test.subject || '—'}</p>
          </div>
          <div>
            <span className="meta-label">Topic</span>
            <div className="chip-row">
              {topics.length
                ? topics.map((topic) => (
                    <span key={topic} className="chip chip--tag">
                      {topic}
                    </span>
                  ))
                : '—'}
            </div>
          </div>
          <div>
            <span className="meta-label">Sub Topic</span>
            <div className="chip-row">
              {subTopics.length
                ? subTopics.map((sub) => (
                    <span key={sub} className="chip chip--tag">
                      {sub}
                    </span>
                  ))
                : '—'}
            </div>
          </div>
        </div>

        <div className="test-summary__stats">
          <span>
            <Clock3 size={16} /> {test.total_time || 0} Min
          </span>
          <span>
            <FileQuestion size={16} /> {test.total_questions || 0} Q's
          </span>
          <span>
            <Trophy size={16} /> {test.total_marks || 0} Marks
          </span>
        </div>
      </div>
    </article>
  )
}
