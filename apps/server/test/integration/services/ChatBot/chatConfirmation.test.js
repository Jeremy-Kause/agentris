import { after, before, beforeEach, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'

import { resetChatCircuitBreaker } from '../../../../src/services/ChatBot/utils/aiChatClient.js'
import {
  DRAFT_TTL_MS,
  describeDraft,
  editableFields,
} from '../../../../src/services/ChatBot/utils/draftFormatter.js'
import {
  OWNER,
  STAFF,
  confirm,
  createMockAIServer,
  createStore,
  send,
} from '../../../helpers/chatFixture.js'

const mockKey = randomBytes(32).toString('hex')
const mockAI = createMockAIServer(mockKey)
const previousUrl = process.env.AI_SERVICE_URL
const previousKey = process.env.AI_INTERNAL_API_KEY

before(async () => {
  process.env.AI_SERVICE_URL = await mockAI.start()
  process.env.AI_INTERNAL_API_KEY = mockKey
})

after(() => {
  mockAI.close()
  if (previousUrl === undefined) delete process.env.AI_SERVICE_URL
  else process.env.AI_SERVICE_URL = previousUrl
  if (previousKey === undefined) delete process.env.AI_INTERNAL_API_KEY
  else process.env.AI_INTERNAL_API_KEY = previousKey
})

beforeEach(() => resetChatCircuitBreaker())

describe('POST /api/chat/confirm', () => {
  test('setuju: transaksi tersimpan, status approved, dan tidak bisa diulang', async () => {
    const store = createStore()
    const { actionId } = (await send(store, 'belanja')).res.body.data.confirmation

    const first = await confirm(store, actionId, 'approved')
    assert.equal(first.res.statusCode, 201)
    assert.equal(first.res.body.data.status, 'approved')
    assert.equal(store.logs[0].statusKonfirmasi, 'approved')
    assert.match(store.logs[0].refTransaksiId, /^PG-/)

    const second = await confirm(store, actionId, 'approved')
    assert.equal(second.res.statusCode, 409)
  })

  test('batal: status rejected', async () => {
    const store = createStore()
    const { actionId } = (await send(store, 'belanja')).res.body.data.confirmation

    const { res } = await confirm(store, actionId, 'rejected')
    assert.equal(res.statusCode, 200)
    assert.equal(store.logs[0].statusKonfirmasi, 'rejected')
  })

  test('draft milik pengguna lain ditolak 403', async () => {
    const store = createStore()
    const { actionId } = (await send(store, 'belanja')).res.body.data.confirmation

    const { res } = await confirm(store, actionId, 'approved', STAFF)
    assert.equal(res.statusCode, 403)
    assert.equal(store.logs[0].statusKonfirmasi, 'pending')
  })

  test('draft lewat 15 menit atau tidak dikenal mendapat 404', async () => {
    const store = createStore()
    const { actionId } = (await send(store, 'belanja')).res.body.data.confirmation
    store.advance(DRAFT_TTL_MS)

    assert.equal((await confirm(store, actionId, 'approved')).res.statusCode, 404)
    assert.equal((await confirm(store, 'ACT-TIDAKADA', 'approved')).res.statusCode, 404)
    assert.equal(store.logs[0].statusKonfirmasi, 'pending')
  })
})

describe('Draft dengan menu tak dikenal dan draft hasil edit', () => {
  const editedIncome = {
    tanggal: '2026-12-18',
    sumberPesanan: 'GoFood',
    items: [
      { menuId: 'M-SOTO', quantity: 2 },
      { menuId: 'M-LELE', quantity: 1 },
    ],
    total: 35000,
  }

  test('menu tak dikenal ikut di draft dan ditandai', async () => {
    const store = createStore()
    const { res } = await send(store, 'jual')

    const { confirmation } = res.body.data
    assert.equal(confirmation.status, 'pending')
    assert.deepEqual(confirmation.payload.unknownItems, [
      { name: 'penyetan lele', quantity: 1 },
    ])
    assert.equal(confirmation.payload.total, 20000)
    assert.match(confirmation.description, /1x penyetan lele \(belum dikenali\)/)
  })

  test('semua menu tak dikenal tetap menjadi draft; data AI tidak valid dibalas teks', async () => {
    const store = createStore()
    const asing = (await send(store, 'jual asing')).res.body.data.confirmation
    assert.deepEqual(asing.payload.items, [])
    assert.equal(asing.payload.unknownItems[0].name, 'nasi kucing')

    const rusak = (await send(store, 'jual rusak')).res.body.data
    assert.equal(rusak.confirmation, null)
    assert.match(rusak.reply, /belum valid/)
  })

  test('tidak bisa disimpan selama masih ada menu tak dikenal', async () => {
    const store = createStore()
    const { actionId } = (await send(store, 'jual')).res.body.data.confirmation

    const tanpaEdit = await confirm(store, actionId, 'approved')
    assert.equal(tanpaEdit.res.statusCode, 400)
    assert.match(tanpaEdit.res.body.message, /belum dikenali/)

    const masihAda = await confirm(store, actionId, 'approved', OWNER, {
      ...editedIncome,
      unknownItems: [{ name: 'penyetan lele', quantity: 1 }],
    })
    assert.equal(masihAda.res.statusCode, 400)

    assert.equal(store.logs[0].statusKonfirmasi, 'pending')
    assert.equal(store.saved.length, 0)
  })

  test('hasil edit disimpan, draft AI asli tetap tercatat', async () => {
    const store = createStore()
    const { actionId } = (await send(store, 'jual')).res.body.data.confirmation

    const { res } = await confirm(store, actionId, 'approved', OWNER, editedIncome)
    assert.equal(res.statusCode, 201)
    assert.match(res.body.data.reply, /1x Penyetan Lele/)
    assert.equal(res.body.data.result.totalTransaksi, 35000)

    const [record] = store.saved
    assert.equal(record.totalTransaksi, 35000)
    assert.equal(record.sumberPesanan, 'GoFood')
    assert.equal(record.sumberData, 'chat')
    assert.equal(record.details.create.length, 2)

    const log = store.logs[0]
    assert.equal(log.statusKonfirmasi, 'approved')
    assert.equal(log.draftPayload.edited, true)
    assert.equal(log.draftPayload.payload.total, 35000)
    assert.equal(log.draftPayload.payload.unknownItems, undefined)
    assert.equal(log.draftPayload.originalPayload.unknownItems[0].name, 'penyetan lele')
    assert.match(log.draftPayload.summary, /^Catatan pemasukan \(Rp\s35\.000\)$/)
  })

  test('total berbeda dari hitungan server ditolak 409 dan draft tetap bisa disimpan', async () => {
    const store = createStore()
    const { actionId } = (await send(store, 'jual')).res.body.data.confirmation

    const salah = await confirm(store, actionId, 'approved', OWNER, {
      ...editedIncome,
      total: 30000,
    })
    assert.equal(salah.res.statusCode, 409)
    assert.equal(store.logs[0].statusKonfirmasi, 'pending')

    const benar = await confirm(store, actionId, 'approved', OWNER, editedIncome)
    assert.equal(benar.res.statusCode, 201)
  })

  test('isian tidak valid atau menu tidak tersedia ditolak 400 tanpa mengunci draft', async () => {
    const store = createStore()
    const { actionId } = (await send(store, 'jual')).res.body.data.confirmation

    const cases = [
      { ...editedIncome, items: [{ menuId: 'M-HAPUS', quantity: 1 }], total: 0 },
      { ...editedIncome, items: [{ menuId: 'M-SOTO', quantity: 0 }] },
      { ...editedIncome, items: [] },
      { ...editedIncome, sumberPesanan: 'Tokopedia' },
      { ...editedIncome, total: undefined },
    ]

    for (const payload of cases) {
      const { res } = await confirm(store, actionId, 'approved', OWNER, payload)
      assert.equal(res.statusCode, 400, JSON.stringify(payload))
    }

    assert.equal(store.logs[0].statusKonfirmasi, 'pending')
    assert.equal(store.saved.length, 0)
  })

  test('draft pengeluaran bisa diedit; tanpa perubahan tidak ditandai edited', async () => {
    const store = createStore()
    const first = (await send(store, 'belanja')).res.body.data.confirmation

    const edited = await confirm(store, first.actionId, 'approved', OWNER, {
      tanggal: '2026-12-17',
      kategori: 'Umum',
      items: [
        { item: 'Ayam 2 kg', harga: 70000 },
        { item: 'Gas elpiji', harga: 22000 },
      ],
      total: 92000,
    })
    assert.equal(edited.res.statusCode, 201)
    assert.deepEqual(
      store.saved.map((item) => [item.namaItem, item.total]),
      [['Ayam 2 kg', 70000], ['Gas elpiji', 22000]],
    )
    assert.equal(store.logs[0].draftPayload.edited, true)

    const second = (await send(store, 'belanja')).res.body.data.confirmation
    const unchanged = await confirm(store, second.actionId, 'approved', OWNER, {
      tanggal: '2026-12-18',
      kategori: 'Umum',
      items: [{ item: 'Ayam 2 kg', harga: 74000 }],
      total: 74000,
    })
    assert.equal(unchanged.res.statusCode, 201)
    assert.equal(store.logs[1].draftPayload.edited, undefined)
  })

  test('describeDraft & editableFields menampilkan dan mendeteksi edit sumberPesanan', async () => {
    const basePayload = {
      tanggal: '2026-12-18',
      sumberPesanan: 'Umum',
      items: [
        { menuId: 'M-SOTO', name: 'Soto Ayam', quantity: 2, price: 10000, subtotal: 20000 },
      ],
      total: 20000,
    }
    const changedPayload = { ...basePayload, sumberPesanan: 'GoFood' }

    assert.match(describeDraft('create_penjualan', basePayload).description, /Kanal: Umum$/)
    assert.match(describeDraft('create_penjualan', changedPayload).description, /Kanal: GoFood$/)
    assert.notEqual(
      editableFields('create_penjualan', basePayload),
      editableFields('create_penjualan', changedPayload),
    )

    const store = createStore()
    const { actionId } = (await send(store, 'jual umum')).res.body.data.confirmation

    const { res } = await confirm(store, actionId, 'approved', OWNER, {
      tanggal: '2026-12-18',
      sumberPesanan: 'GoFood',
      items: [{ menuId: 'M-SOTO', quantity: 2 }],
      total: 20000,
    })

    assert.equal(res.statusCode, 201)
    assert.equal(store.saved[0].sumberPesanan, 'GoFood')
    assert.equal(store.logs[0].draftPayload.edited, true)
    assert.equal(store.logs[0].draftPayload.originalPayload.sumberPesanan, 'Umum')
    assert.equal(store.logs[0].draftPayload.payload.sumberPesanan, 'GoFood')
    assert.match(store.logs[0].draftPayload.description, /Kanal: GoFood$/)
  })
})
