import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { AppLayout } from '@/components/layout'
import {
  Alert,
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
  PageLoader,
  Pagination,
  Select,
} from '@/components/ui'
import { deleteTest, getTests } from '@/api'
import type { Test } from '@/types'
import { ROUTES } from '@/utils/constants'
import {
  buildPath,
  formatDate,
  formatDifficulty,
  formatTestType,
  getErrorMessage,
  getStatusClass,
} from '@/utils/helpers'

const PAGE_SIZE = 8

export function DashboardPage() {
  const navigate = useNavigate()
  const [tests, setTests] = useState<Test[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const loadTests = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getTests()
      setTests(data)
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load tests'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadTests()
  }, [loadTests])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return tests.filter((test) => {
      const matchesSearch =
        !q ||
        test.name?.toLowerCase().includes(q) ||
        String(test.subject || '').toLowerCase().includes(q) ||
        String(test.type || '').toLowerCase().includes(q)
      const matchesStatus =
        !statusFilter ||
        String(test.status || 'draft').toLowerCase() === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [tests, search, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))

  useEffect(() => {
    setPage(1)
  }, [search, statusFilter])

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return filtered.slice(start, start + PAGE_SIZE)
  }, [filtered, page])

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    try {
      await deleteTest(deleteId)
      setTests((prev) => prev.filter((t) => t.id !== deleteId))
      setDeleteId(null)
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete test'))
      setDeleteId(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <AppLayout breadcrumbs={['Dashboard', 'Test List']}>
      <div className="page-header">
        <div>
          <h1>Test List</h1>
          <p>Manage, edit and publish all your tests in one place.</p>
        </div>
        <Button className="create-test-btn" onClick={() => navigate(ROUTES.CREATE_TEST)}>
          <Plus size={18} strokeWidth={2.5} />
          <span>Create New Test</span>
        </Button>
      </div>

      <div className="toolbar">
        <div className="toolbar__search">
          <Search size={16} />
          <Input
            placeholder="Search by name, subject or type"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          options={[
            { value: 'draft', label: 'Draft' },
            { value: 'live', label: 'Live' },
            { value: 'scheduled', label: 'Scheduled' },
          ]}
          placeholder="All statuses"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        />
      </div>

      {error ? <Alert type="error">{error}</Alert> : null}

      {loading ? (
        <PageLoader label="Loading tests..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No tests found"
          description="Create your first test or adjust your filters."
          action={
            <Button className="create-test-btn" onClick={() => navigate(ROUTES.CREATE_TEST)}>
              <Plus size={16} strokeWidth={2.5} />
              <span>Create New Test</span>
            </Button>
          }
        />
      ) : (
        <>
          <div className="table-card desktop-only">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Subject</th>
                  <th>Type</th>
                  <th>Difficulty</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((test) => (
                  <tr key={test.id}>
                    <td>
                      <strong>{test.name}</strong>
                      <div className="muted">
                        {test.total_questions || 0} Q · {test.total_marks || 0} Marks
                      </div>
                    </td>
                    <td>{test.subject || '—'}</td>
                    <td>{formatTestType(test.type)}</td>
                    <td>{formatDifficulty(test.difficulty)}</td>
                    <td>
                      <span className={getStatusClass(test.status)}>
                        {String(test.status || 'draft')}
                      </span>
                    </td>
                    <td>{formatDate(test.created_at)}</td>
                    <td>
                      <div className="row-actions row-actions--table">
                        <Link
                          className="icon-btn icon-btn--view"
                          to={buildPath(ROUTES.PREVIEW, test.id)}
                          aria-label="View"
                          title="View"
                        >
                          <Eye size={14} />
                        </Link>
                        <Link
                          className="icon-btn icon-btn--edit"
                          to={buildPath(ROUTES.EDIT_TEST, test.id)}
                          aria-label="Edit"
                          title="Edit"
                        >
                          <Pencil size={14} />
                        </Link>
                        <button
                          type="button"
                          className="icon-btn icon-btn--danger"
                          onClick={() => setDeleteId(test.id)}
                          aria-label="Delete"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card-grid mobile-only">
            {paginated.map((test) => (
              <article key={test.id} className="test-card">
                <div className="test-card__top">
                  <h3>{test.name}</h3>
                  <span className={getStatusClass(test.status)}>
                    {String(test.status || 'draft')}
                  </span>
                </div>
                <p>{test.subject || '—'}</p>
                <div className="chip-row">
                  <Badge variant="primary">{formatTestType(test.type)}</Badge>
                  <Badge variant="muted">{formatDifficulty(test.difficulty)}</Badge>
                </div>
                <div className="muted">Created {formatDate(test.created_at)}</div>
                <div className="row-actions">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate(buildPath(ROUTES.PREVIEW, test.id))}
                  >
                    View
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => navigate(buildPath(ROUTES.EDIT_TEST, test.id))}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => setDeleteId(test.id)}
                  >
                    Delete
                  </Button>
                </div>
              </article>
            ))}
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}

      <Modal
        open={Boolean(deleteId)}
        title="Delete test?"
        onClose={() => setDeleteId(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button variant="danger" loading={deleting} onClick={() => void handleDelete()}>
              Delete
            </Button>
          </>
        }
      >
        <p>This action cannot be undone. The selected test will be removed permanently.</p>
      </Modal>
    </AppLayout>
  )
}
