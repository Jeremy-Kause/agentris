import { parsePriceInput } from './expensePrice'

export function hasExpenseInput(row) {
  return Boolean(row?.item?.trim() || String(row?.harga ?? '').trim())
}

export function getExpenseRowErrors(row) {
  if (!hasExpenseInput(row)) return {}

  const errors = {}
  const price = parsePriceInput(row.harga)

  if (!row.item.trim()) errors.item = 'Masukkan nama barang.'
  if (!Number.isFinite(price) || price <= 0) {
    errors.harga = 'Masukkan harga lebih dari Rp0.'
  }

  return errors
}

export function validateExpenseForm(rows, tanggal, kategori) {
  const enteredRows = rows.filter(hasExpenseInput)
  const errors = {}

  if (enteredRows.length === 0 && rows[0]) {
    errors[rows[0].id] = {
      item: 'Masukkan nama barang.',
      harga: 'Masukkan harga.',
    }
  } else {
    enteredRows.forEach((row) => {
      const rowErrors = getExpenseRowErrors(row)
      if (Object.keys(rowErrors).length > 0) errors[row.id] = rowErrors
    })
  }

  const dateError = tanggal ? '' : 'Pilih tanggal pengeluaran.'
  const hasRowErrors = Object.keys(errors).length > 0
  const ok = enteredRows.length > 0 && !dateError && !hasRowErrors
  const firstInvalidRow = enteredRows.find((row) => errors[row.id])
  const firstField = firstInvalidRow
    ? Object.keys(errors[firstInvalidRow.id])[0]
    : errors[rows[0]?.id]
      ? 'item'
      : null
  const firstError = dateError
    ? { field: 'date' }
    : firstInvalidRow
      ? { rowId: firstInvalidRow.id, field: firstField }
      : errors[rows[0]?.id]
        ? { rowId: rows[0].id, field: firstField }
        : null

  const items = enteredRows.map((row) => ({
    item: row.item.trim(),
    harga: parsePriceInput(row.harga),
  }))

  return {
    ok,
    errors,
    dateError,
    firstError,
    summary: !ok
      ? dateError ||
        (enteredRows.length === 0
          ? 'Isi nama barang dan harga untuk sedikitnya satu item.'
          : 'Periksa nama barang dan harga pada baris yang ditandai.')
      : '',
    data: ok
      ? {
          tanggal,
          kategori,
          items,
          total: items.reduce((sum, row) => sum + row.harga, 0),
        }
      : null,
  }
}
