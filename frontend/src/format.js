export function formatQty(value) {
  const n = Number(value)
  if (Number.isNaN(n)) return value
  return n.toLocaleString('ru-RU', { maximumFractionDigits: 3 })
}
