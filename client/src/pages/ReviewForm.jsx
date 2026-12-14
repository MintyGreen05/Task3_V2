import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'

const defaults = { courseCode: '', rating: 5, comment: '' }

export default function ReviewForm() {
  const nav = useNavigate()
  const { id } = useParams()
  const [form, setForm] = useState(defaults)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!id) {
      setForm(defaults)
      setError('')
      setLoading(false)
      return
    }

    let cancelled = false
    setError('')
    setLoading(true)

    api.get('/reviews/' + id)
      .then(({ data }) => {
        if (cancelled) return
        const { courseCode, rating, comment } = data.review
        setForm({ courseCode, rating, comment: comment || '' })
      })
      .catch(err => {
        if (!cancelled) setError(err?.response?.data?.message || 'Could not load review')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
  }, [id])

  function onChange(e) {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: name === 'rating' ? Number(value) : value }))
  }

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      if (id) {
        await api.patch('/reviews/' + id, form)
      } else {
        await api.post('/reviews', form)
      }
      nav('/reviews')
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not save review')
    }
  }

  async function onDelete() {
    if (!window.confirm('Are you sure you want to delete this review?')) return

    setError('')
    try {
      await api.delete('/reviews/' + id)
      nav('/reviews')
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not delete review')
    }
  }

  return (
    <div className="max-w-lg mx-auto card">
      <h1 className="text-xl font-semibold mb-4">{id ? 'Edit' : 'Write'} Review</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <label className="block space-y-1">
          <span className="text-sm font-medium">Course code</span>
          <input
            className="input"
            name="courseCode"
            placeholder="e.g. CS101"
            value={form.courseCode}
            onChange={onChange}
            minLength={2}
            required
            disabled={loading}
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm font-medium">Rating</span>
          <select
            className="input"
            name="rating"
            value={form.rating}
            onChange={onChange}
            required
            disabled={loading}
          >
            {[1, 2, 3, 4, 5].map(rating => (
              <option key={rating} value={rating}>{rating}</option>
            ))}
          </select>
        </label>
        <label className="block space-y-1">
          <span className="text-sm font-medium">Comment (optional)</span>
          <textarea
            className="input"
            name="comment"
            value={form.comment}
            onChange={onChange}
            disabled={loading}
            rows={4}
          />
        </label>
        {error && <div className="text-red-600 text-sm">{error}</div>}
        <div className="flex gap-2">
          <button className="btn" type="submit" disabled={loading}>Save</button>
          {id && (
            <button className="btn" type="button" onClick={onDelete} disabled={loading}>
              Delete
            </button>
          )}
        </div>
      </form>
    </div>
  )
}
