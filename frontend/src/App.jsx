import { useState } from 'react'
import Categories from './pages/Categories.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Equipment from './pages/Equipment.jsx'
import Import from './pages/Import.jsx'
import Items from './pages/Items.jsx'
import Movements from './pages/Movements.jsx'
import Stock from './pages/Stock.jsx'
import Suppliers from './pages/Suppliers.jsx'
import Warehouses from './pages/Warehouses.jsx'

const MENU = [
  { key: 'dashboard', label: 'Дашборд', component: Dashboard },
  { key: 'items', label: 'Номенклатура', component: Items },
  { key: 'categories', label: 'Категории', component: Categories },
  { key: 'stock', label: 'Остатки', component: Stock },
  { key: 'movements', label: 'Приход / Расход', component: Movements },
  { key: 'warehouses', label: 'Склады', component: Warehouses },
  { key: 'suppliers', label: 'Поставщики', component: Suppliers },
  { key: 'equipment', label: 'Оборудование', component: Equipment },
  { key: 'import', label: 'Импорт из файла', component: Import },
]

export default function App() {
  const [active, setActive] = useState('dashboard')
  const Active = MENU.find((m) => m.key === active)?.component ?? Dashboard

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="top-bar-brand">📦 Inventory</div>
        <div className="top-bar-sub">Учёт ТМЦ — от гайки до двигателя</div>
      </header>
      <div className="app-body">
        <nav className="sidebar">
          {MENU.map((m) => (
            <button
              key={m.key}
              className={`sidebar-item ${active === m.key ? 'sidebar-item--active' : ''}`}
              onClick={() => setActive(m.key)}
            >
              {m.label}
            </button>
          ))}
        </nav>
        <main className="content">
          <Active />
        </main>
      </div>
    </div>
  )
}
