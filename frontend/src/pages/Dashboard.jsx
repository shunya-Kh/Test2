import { useEffect, useState } from 'react'
import { api } from '../api.js'

export default function Dashboard() {
  const [summary, setSummary] = useState(null)

  useEffect(() => {
    api.dashboard.summary().then(setSummary).catch(console.error)
  }, [])

  if (!summary) return <div className="loading">Загрузка...</div>

  const cards = [
    { label: 'Позиций номенклатуры', value: summary.total_items },
    { label: 'Категорий', value: summary.total_categories },
    { label: 'Складов', value: summary.total_warehouses },
    { label: 'Ниже минимального остатка', value: summary.low_stock_count, warn: summary.low_stock_count > 0 },
    { label: 'Движений за 24ч', value: summary.movements_today },
  ]

  return (
    <div>
      <h1 className="page-title">Дашборд</h1>
      <div className="stat-grid">
        {cards.map((c) => (
          <div key={c.label} className={`stat-card ${c.warn ? 'stat-card--warn' : ''}`}>
            <div className="stat-value">{c.value}</div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
