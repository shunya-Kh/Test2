import { useState } from 'react'
import { api } from '../api.js'

export default function Import() {
  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)

  const upload = async () => {
    if (!file) return
    setBusy(true)
    try {
      const res = await api.importItems(file)
      setResult(res)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <h1 className="page-title">Импорт номенклатуры из файла</h1>
      <p>
        Загрузите CSV-файл с колонками: <code>name</code> (обязательно), <code>sku</code>, <code>category</code>, <code>unit</code>,{' '}
        <code>min_stock</code>. Категории и единицы измерения, которых ещё нет в базе, будут созданы автоматически.
      </p>
      <input type="file" accept=".csv" onChange={(e) => setFile(e.target.files[0])} />
      <div style={{ marginTop: 12 }}>
        <button className="btn btn--primary" disabled={!file || busy} onClick={upload}>
          {busy ? 'Загрузка...' : 'Загрузить'}
        </button>
      </div>
      {result && (
        <p style={{ marginTop: 16 }}>
          Готово: создано — {result.created}, обновлено — {result.updated}.
        </p>
      )}
    </div>
  )
}
