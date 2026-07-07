import { useEffect, useState } from 'react'
import { api } from '../api.js'
import Modal from '../components/Modal.jsx'

const emptyForm = { name: '', location: '' }

export default function Equipment() {
  const [equipment, setEquipment] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)

  const load = () => api.equipment.list().then(setEquipment)
  useEffect(() => {
    load()
  }, [])

  const save = async () => {
    await api.equipment.create(form)
    setForm(emptyForm)
    setModalOpen(false)
    load()
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Оборудование</h1>
        <button className="btn btn--primary" onClick={() => setModalOpen(true)}>
          + Создать
        </button>
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th>Название</th>
            <th>Расположение</th>
          </tr>
        </thead>
        <tbody>
          {equipment.map((e) => (
            <tr key={e.id}>
              <td>{e.name}</td>
              <td>{e.location}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {modalOpen && (
        <Modal title="Новое оборудование" onClose={() => setModalOpen(false)} onSave={save}>
          <label>Название</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <label>Расположение</label>
          <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
        </Modal>
      )}
    </div>
  )
}
