import { useEffect, useState } from 'react'
import { api } from '../api.js'
import Modal from '../components/Modal.jsx'

const emptyForm = { name: '', contact: '' }

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)

  const load = () => api.suppliers.list().then(setSuppliers)
  useEffect(() => {
    load()
  }, [])

  const save = async () => {
    await api.suppliers.create(form)
    setForm(emptyForm)
    setModalOpen(false)
    load()
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Поставщики</h1>
        <button className="btn btn--primary" onClick={() => setModalOpen(true)}>
          + Создать
        </button>
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th>Название</th>
            <th>Контакт</th>
          </tr>
        </thead>
        <tbody>
          {suppliers.map((s) => (
            <tr key={s.id}>
              <td>{s.name}</td>
              <td>{s.contact}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {modalOpen && (
        <Modal title="Новый поставщик" onClose={() => setModalOpen(false)} onSave={save}>
          <label>Название</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <label>Контакт</label>
          <input value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} />
        </Modal>
      )}
    </div>
  )
}
