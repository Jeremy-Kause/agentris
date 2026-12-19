import { fileURLToPath } from 'node:url'
import { addMenuSchema } from '../src/services/Menus/validation/schema.js'

// Daftar menu warung dari tim DS. File yang sama dipakai dasbor Streamlit dan model forecast,
// jadi ID menu di database sama dengan ID di dataset.
export const MENU_CSV_PATH = fileURLToPath(
  new URL('../../../data-science/datasets/reference/referensi_menu.csv', import.meta.url),
)

const MENU_CSV_HEADER = ['id_menu', 'kategori', 'nama_menu', 'harga']
const CSV_COLUMN = { name: 'nama_menu', kategori: 'kategori', price: 'harga' }

// Sama dengan pola generateNextMenuId, supaya menu yang ditambahkan pemilik berlanjut ke ID berikutnya.
const MENU_ID_PATTERN = /^M\d{3}$/

// Memecah teks CSV menjadi baris dan kolom, termasuk kolom berkutip ("a, b") dan kutip ganda ("").
const splitCsv = (text) => {
  const rows = []
  let row = []
  let field = ''
  let quoted = false

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i]

    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"'
        i += 1
      } else if (char === '"') {
        quoted = false
      } else {
        field += char
      }
    } else if (char === '"') {
      quoted = true
    } else if (char === ',') {
      row.push(field)
      field = ''
    } else if (char === '\n') {
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else if (char !== '\r') {
      field += char
    }
  }

  if (field || row.length) {
    row.push(field)
    rows.push(row)
  }

  return rows
}

// Mengubah CSV menu menjadi data tabel menus. Semua baris dicek dulu dengan aturan yang sama
// seperti tambah menu di aplikasi, lalu semua kesalahan dilaporkan sekaligus beserta nomor barisnya.
export const parseMenuCsv = (text) => {
  const [header = [], ...lines] = splitCsv(text.replace(/^\uFEFF/, ''))

  if (header.join(',') !== MENU_CSV_HEADER.join(',')) {
    throw new Error(`Header CSV menu harus "${MENU_CSV_HEADER.join(',')}".`)
  }

  const errors = []
  const ids = new Set()
  const names = new Set()
  const menus = []

  lines.forEach((columns, index) => {
    const line = index + 2

    if (columns.length === 1 && !columns[0].trim()) return

    if (columns.length !== MENU_CSV_HEADER.length) {
      errors.push(`baris ${line}: harus ${MENU_CSV_HEADER.length} kolom, ada ${columns.length}`)
      return
    }

    const [idMenu, kategori, name, price] = columns.map((column) => column.trim())
    const { error, value } = addMenuSchema.validate({ name, kategori, price }, { abortEarly: false })

    if (error) {
      errors.push(
        ...error.details.map(({ path, message }) => `baris ${line} (${CSV_COLUMN[path[0]]}): ${message}`),
      )
      return
    }

    if (!MENU_ID_PATTERN.test(idMenu)) {
      errors.push(`baris ${line}: id_menu "${idMenu}" harus berformat M001`)
      return
    }

    if (ids.has(idMenu)) {
      errors.push(`baris ${line}: id_menu ${idMenu} dipakai lebih dari sekali`)
      return
    }

    const nameKey = value.name.toLowerCase()
    if (names.has(nameKey)) {
      errors.push(`baris ${line}: nama_menu "${value.name}" dipakai lebih dari sekali`)
      return
    }

    ids.add(idMenu)
    names.add(nameKey)
    menus.push({ idMenu, kategori: value.kategori, namaMenu: value.name, harga: value.price })
  })

  if (errors.length) {
    throw new Error(`Data CSV menu belum sesuai:\n${errors.map((item) => `- ${item}`).join('\n')}`)
  }

  if (!menus.length) {
    throw new Error('CSV menu tidak berisi menu.')
  }

  return menus
}
