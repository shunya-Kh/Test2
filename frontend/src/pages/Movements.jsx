import { useEffect, useState } from 'react'
import { api } from '../api.js'
import Modal from '../components/Modal.jsx'
import { formatQty } from '../format.js'

const TYPE_LABELS = { income: 'Приход', expense: 'Расход', adjustment: 'Корректировка', transfer: 'Перемещение' }

const emptyForm = { item_id: '', warehouse_id: '', movement_type: 'income', quantity: '', reference: '', supplier_id: '' }
const emptyTransfer = { item_id: '', from_warehouse_id: '', to_warehouse_id: '', quantity: '', reference: '' }

export default function Movements() {
  const [movements, setMovements] = useState([])
  const [items, setItems] = useState([])
  const [warehouses, setWarehouses] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [transferOpen, setTransferOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [transferForm, setTransferForm] = useState(emptyTransfer)

  const load = () => api.movements.list().then(setMovements)
  useEffect(() => {
    load()
  }, [])
  useEffect(() => {
    api.items.list().then(setItems)
    api.warehouses.list().then(setWarehouses)
    api.suppliers.list().then(setSuppliers)
  }, [])

  const save = async () => {
    await api.movements.create({
      item_id: Number(form.item_id),
      warehouse_id: Number(form.warehouse_id),
      movement_type: form.movement_type,
      quantity: Number(form.quantity),
      reference: form.reference || null,
      supplier_id: form.supplier_id ? Number(form.supplier_id) : null,
    })
    setForm(emptyForm)
    setModalOpen(false)
    load()
  }

  const saveTransfer = async () => {
    await api.movements.transfer({
      item_id: Number(transferForm.item_id),
      from_warehouse_id: Number(transferForm.from_warehouse_id),
      to_warehouse_id: Number(transferForm.to_warehouse_id),
      quantity: Number(transferForm.quantity),
      reference: transferForm.reference || null,
    })
    setTransferForm(emptyTransfer)
    setTransferOpen(false)
    load()
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Приход / Расход</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn" onClick={() => setTransferOpen(true)}>
            Перемещение
          </button>
          <button className="btn btn--primary" onClick={() => setModalOpen(true)}>
            + Создать
          </button>
        </div>
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th>Дата</th>
            <th>Тип</th>
            <th>Позиция</th>
            <th>Склад</th>
            <th>Кол-во</th>
            <th>Основание</th>
          </tr>
        </thead>
        <tbody>
          {movements.map((m) => (
            <tr key={m.id}>
              <td>{new Date(m.created_at).toLocaleString('ru-RU')}</td>
              <td>{TYPE_LABELS[m.movement_type] || m.movement_type}</td>
              <td>{m.item_name}</td>
              <td>{m.warehouse_name}</td>
              <td>{formatQty(m.quantity)}</td>
              <td>{m.reference}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {modalOpen && (
        <Modal title="Новое движение" onClose={() => setModalOpen(false)} onSave={save}>
          <label>Тип</label>
          <select value={form.movement_type} onChange={(e) => setForm({ ...form, movement_type: e.target.value })}>
            <option value="income">Приход</option>
            <option value="expense">Расход</option>
            <option value="adjustment">Корректировка</option>
          </select>
          <label>Позиция</label>
          <select value={form.item_id} onChange={(e) => setForm({ ...form, item_id: e.target.value })}>
            <option value="">—</option>
            {items.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </select>
          <label>Склад</label>
          <select value={form.warehouse_id} onChange={(e) => setForm({ ...form, warehouse_id: e.target.value })}>
            <option value="">—</option>
            {warehouses.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
          <label>Количество</label>
          <input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
          {form.movement_type === 'income' && (
            <>
              <label>Поставщик</label>
              <select value={form.supplier_id} onChange={(e) => setForm({ ...form, supplier_id: e.target.value })}>
                <option value="">—</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </>
          )}
          <label>Основание / комментарий</label>
          <input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} />
        </Modal>
      )}

      {transferOpen && (
        <Modal title="Перемещение между складами" onClose={() => setTransferOpen(false)} onSave={saveTransfer}>
          <label>Позиция</label>
          <select value={transferForm.item_id} onChange={(e) => setTransferForm({ ...transferForm, item_id: e.target.value })}>
            <option value="">—</option>
            {items.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </select>
          <label>Откуда</label>
          <select
            value={transferForm.from_warehouse_id}
            onChange={(e) => setTransferForm({ ...transferForm, from_warehouse_id: e.target.value })}
          >
            <option value="">—</option>
            {warehouses.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
          <label>Куда</label>
          <select
            value={transferForm.to_warehouse_id}
            onChange={(e) => setTransferForm({ ...transferForm, to_warehouse_id: e.target.value })}
          >
            <option value="">—</option>
            {warehouses.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
          <label>Количество</label>
          <input
            type="number"
            value={transferForm.quantity}
            onChange={(e) => setTransferForm({ ...transferForm, quantity: e.target.value })}
          />
          <label>Основание</label>
          <input value={transferForm.reference} onChange={(e) => setTransferForm({ ...transferForm, reference: e.target.value })} />
        </Modal>
      )}
    </div>
  )
}
