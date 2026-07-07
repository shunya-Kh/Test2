import { useEffect, useState } from 'react'
import { api } from '../api.js'
import Modal from '../components/Modal.jsx'
import { formatQty } from '../format.js'

const emptyForm = { name: '', sku: '', category_id: '', unit_id: '', min_stock: 0 }

export default function Items() {
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [units, setUnits] = useState([])
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const load = () => {
    const params = {}
    if (search) params.search = search
    api.items.list(params).then(setItems).catch(console.error)
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  useEffect(() => {
    api.categories.list().then(setCategories)
    api.units.list().then(setUnits)
  }, [])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      name: item.name,
      sku: item.sku || '',
      category_id: item.category_id || '',
      unit_id: item.unit_id || '',
      min_stock: item.min_stock,
    })
    setModalOpen(true)
  }

  const save = async () => {
    const payload = {
      ...form,
      category_id: form.category_id ? Number(form.category_id) : null,
      unit_id: form.unit_id ? Number(form.unit_id) : null,
      min_stock: Number(form.min_stock) || 0,
    }
    if (editing) await api.items.update(editing.id, payload)
    else await api.items.create(payload)
    setModalOpen(false)
    load()
  }

  const remove = async (id) => {
    if (!confirm('Удалить позицию?')) return
    await api.items.remove(id)
    load()
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Номенклатура</h1>
        <button className="btn btn--primary" onClick={openCreate}>
          + Создать
        </button>
      </div>
      <input
        className="search-input"
        placeholder="Поиск по названию или артикулу..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <table className="data-table">
        <thead>
          <tr>
            <th>Артикул</th>
            <th>Название</th>
            <th>Категория</th>
            <th>Ед.</th>
            <th>Остаток</th>
            <th>Мин.</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((it) => (
            <tr key={it.id} className={Number(it.total_quantity) <= Number(it.min_stock) ? 'row--warn' : ''}>
              <td>{it.sku}</td>
              <td>{it.name}</td>
              <td>{it.category_name}</td>
              <td>{it.unit_name}</td>
              <td>{formatQty(it.total_quantity)}</td>
              <td>{formatQty(it.min_stock)}</td>
              <td>
                <button className="link-btn" onClick={() => openEdit(it)}>
                  Изменить
                </button>
                <button className="link-btn link-btn--danger" onClick={() => remove(it.id)}>
                  Удалить
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {modalOpen && (
        <Modal title={editing ? 'Редактировать позицию' : 'Новая позиция'} onClose={() => setModalOpen(false)} onSave={save}>
          <label>Название</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <label>Артикул</label>
          <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
          <label>Категория</label>
          <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
            <option value="">—</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <label>Единица измерения</label>
          <select value={form.unit_id} onChange={(e) => setForm({ ...form, unit_id: e.target.value })}>
            <option value="">—</option>
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
          <label>Минимальный остаток</label>
          <input type="number" value={form.min_stock} onChange={(e) => setForm({ ...form, min_stock: e.target.value })} />
        </Modal>
      )}
    </div>
  )
}
