import { useEffect, useState } from 'react'
import { api } from '../api.js'
import Modal from '../components/Modal.jsx'

const emptyForm = { name: '', parent_id: '' }

export default function Categories() {
  const [categories, setCategories] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const load = () => api.categories.list().then(setCategories)
  useEffect(() => {
    load()
  }, [])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  const openEdit = (c) => {
    setEditing(c)
    setForm({ name: c.name, parent_id: c.parent_id || '' })
    setModalOpen(true)
  }

  const save = async () => {
    const payload = { name: form.name, parent_id: form.parent_id ? Number(form.parent_id) : null }
    if (editing) await api.categories.update(editing.id, payload)
    else await api.categories.create(payload)
    setModalOpen(false)
    load()
  }

  const remove = async (id) => {
    if (!confirm('Удалить категорию?')) return
    await api.categories.remove(id)
    load()
  }

  const parentName = (id) => categories.find((c) => c.id === id)?.name || '—'

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Категории</h1>
        <button className="btn btn--primary" onClick={openCreate}>
          + Создать
        </button>
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th>Название</th>
            <th>Родительская категория</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {categories.map((c) => (
            <tr key={c.id}>
              <td>{c.name}</td>
              <td>{parentName(c.parent_id)}</td>
              <td>
                <button className="link-btn" onClick={() => openEdit(c)}>
                  Изменить
                </button>
                <button className="link-btn link-btn--danger" onClick={() => remove(c.id)}>
                  Удалить
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {modalOpen && (
        <Modal title={editing ? 'Редактировать категорию' : 'Новая категория'} onClose={() => setModalOpen(false)} onSave={save}>
          <label>Название</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <label>Родительская категория</label>
          <select value={form.parent_id} onChange={(e) => setForm({ ...form, parent_id: e.target.value })}>
            <option value="">—</option>
            {categories
              .filter((c) => !editing || c.id !== editing.id)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
          </select>
        </Modal>
      )}
    </div>
  )
}
