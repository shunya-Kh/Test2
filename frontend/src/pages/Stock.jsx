import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { formatQty } from '../format.js'

export default function Stock() {
  const [stock, setStock] = useState([])
  const [warehouses, setWarehouses] = useState([])
  const [warehouseId, setWarehouseId] = useState('')
  const [lowOnly, setLowOnly] = useState(false)

  useEffect(() => {
    api.warehouses.list().then(setWarehouses)
  }, [])

  const load = () => {
    const params = {}
    if (warehouseId) params.warehouse_id = warehouseId
    if (lowOnly) params.low_stock_only = 'true'
    api.stock.list(params).then(setStock)
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [warehouseId, lowOnly])

  return (
    <div>
      <h1 className="page-title">Остатки</h1>
      <div className="page-header">
        <select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)}>
          <option value="">Все склады</option>
          {warehouses.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </select>
        <label style={{ fontSize: 14 }}>
          <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} /> Только ниже минимума
        </label>
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th>Артикул</th>
            <th>Название</th>
            <th>Склад</th>
            <th>Остаток</th>
            <th>Ед.</th>
            <th>Мин.</th>
          </tr>
        </thead>
        <tbody>
          {stock.map((s) => (
            <tr key={`${s.item_id}-${s.warehouse_id}`} className={s.low_stock ? 'row--warn' : ''}>
              <td>{s.sku}</td>
              <td>{s.item_name}</td>
              <td>{s.warehouse_name}</td>
              <td>{formatQty(s.quantity)}</td>
              <td>{s.unit_name}</td>
              <td>{formatQty(s.min_stock)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
