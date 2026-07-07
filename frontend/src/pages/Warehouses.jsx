import { useEffect, useState } from 'react'
import { api } from '../api.js'
import Modal from '../components/Modal.jsx'

export default function Warehouses() {
  const [warehouses, setWarehouses] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [name, setName] = useState('')

  const load = () => api.warehouses.list().then(setWarehouses)
  useEffect(() => {
    load()
  }, [])

  const save = async () => {
    await api.warehouses.create({ name })
    setName('')
    setModalOpen(false)
    load()
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Склады</h1>
        <button className="btn btn--primary" onClick={() => setModalOpen(true)}>
          + Создать
        </button>
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th>Название</th>
          </tr>
        </thead>
        <tbody>
          {warehouses.map((w) => (
            <tr key={w.id}>
              <td>{w.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {modalOpen && (
        <Modal title="Новый склад" onClose={() => setModalOpen(false)} onSave={save}>
          <label>Название</label>
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </Modal>
      )}
    </div>
  )
}
