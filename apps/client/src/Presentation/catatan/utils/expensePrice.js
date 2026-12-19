const inputPriceFormatter = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 0,
})

export function normalizePriceInput(value) {
  return String(value ?? '').replace(/\D/g, '')
}

export function formatPriceInput(value) {
  const digits = normalizePriceInput(value)
  if (!digits) return ''

  const amount = Number(digits)
  return Number.isFinite(amount) ? inputPriceFormatter.format(amount) : ''
}

export function parsePriceInput(value) {
  const digits = normalizePriceInput(value)
  return digits ? Number(digits) : NaN
}
