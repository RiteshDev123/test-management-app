import { CheckCircle2, ChevronRight } from 'lucide-react'

interface QuestionNavItem {
  id: string
  label: string
  completed: boolean
}

interface QuestionNavProps {
  total: number
  items: QuestionNavItem[]
  activeId: string
  onSelect: (id: string) => void
}

export function QuestionNav({ total, items, activeId, onSelect }: QuestionNavProps) {
  return (
    <div className="question-nav">
      <div className="question-nav__head">
        <h3>Question creation</h3>
        <p>Total Questions - {total}</p>
      </div>
      <ul className="question-nav__list">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className={`question-nav__item ${item.id === activeId ? 'is-active' : ''} ${item.completed ? 'is-done' : ''}`}
              onClick={() => onSelect(item.id)}
            >
              <span className="question-nav__left">
                {item.completed ? (
                  <CheckCircle2 size={18} className="question-nav__check" />
                ) : (
                  <span className="question-nav__dot" />
                )}
                {item.label}
              </span>
              <ChevronRight size={16} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
