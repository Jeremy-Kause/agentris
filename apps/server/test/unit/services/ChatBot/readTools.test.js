import { describe, test } from 'node:test'
import assert from 'node:assert/strict'

import { executeReadTool } from '../../../../src/services/ChatBot/utils/readToolExecutor.js'
import { getToolsManifest } from '../../../../src/services/ChatBot/utils/toolRegistry.js'
import { InvariantError } from '../../../../src/exceptions/index.js'
import { MENUS, createStore } from '../../../helpers/chatFixture.js'

describe('readToolExecutor & toolRegistry', () => {
  test('getToolsManifest tidak lagi menyertakan get_recap dan memakai sumberPesanan', () => {
    const manifest = getToolsManifest()
    const names = manifest.tools.map((tool) => tool.name)
    assert.equal(names.includes('get_recap'), false)
    assert.deepEqual(names, [
      'get_menus',
      'get_transactions',
      'get_sentiment_summary',
      'create_penjualan',
      'create_pengeluaran',
    ])

    const createPenjualan = manifest.tools.find((t) => t.name === 'create_penjualan')
    assert.ok(createPenjualan.parameters.properties.sumberPesanan)
    assert.equal(createPenjualan.parameters.properties.namaPembeli, undefined)
  })

  test('get_menus mengembalikan daftar menu aktif sesuai filter', async () => {
    let receivedFilter = null
    const result = await executeReadTool(
      'get_menus',
      { search: 'Soto', kategori: 'Soto' },
      'staff',
      {
        findActiveMenus: async (filter) => {
          receivedFilter = filter
          return [MENUS[0]]
        },
      },
    )

    assert.deepEqual(receivedFilter, { search: 'Soto', kategori: 'Soto' })
    assert.deepEqual(result, {
      total: 1,
      menus: [{ id: 'M-SOTO', name: 'Soto Ayam', kategori: 'Soto', price: 10000 }],
    })
  })

  test('get_transactions meneruskan sumberData ke semua query dan mengintegrasikan findTopMenus', async () => {
    const calls = []
    const result = await executeReadTool(
      'get_transactions',
      { startDate: '2026-12-01', endDate: '2026-12-18', sumberData: 'chat', limit: 10 },
      'owner',
      {
        findAllPenjualan: async (filter) => {
          calls.push(['penjualan', filter])
          return [
            {
              idTransaksi: 'PJ-1',
              tanggal: new Date('2026-12-18T00:00:00.000Z'),
              createdAt: new Date('2026-12-18T05:00:00.000Z'),
              sumberPesanan: 'GoFood',
              totalTransaksi: 35000,
              details: [
                {
                  idDetail: 'PJ-1-01',
                  idMenu: 'M-SOTO',
                  namaMenu: 'Soto Ayam',
                  jumlah: 2,
                  hargaSatuan: 10000,
                  subtotal: 20000,
                },
                {
                  idDetail: 'PJ-1-02',
                  idMenu: 'M-LELE',
                  namaMenu: 'Penyetan Lele',
                  jumlah: 1,
                  hargaSatuan: 15000,
                  subtotal: 15000,
                },
              ],
            },
          ]
        },
        findAllPengeluaran: async (filter) => {
          calls.push(['pengeluaran', filter])
          return [
            {
              idPengeluaran: 'PG-1',
              tanggal: new Date('2026-12-18T00:00:00.000Z'),
              createdAt: new Date('2026-12-18T03:00:00.000Z'),
              namaItem: 'Ayam 2 kg',
              kategori: 'Umum',
              keterangan: null,
              total: 74000,
            },
          ]
        },
        findTopMenus: async (filter, limit) => {
          calls.push(['topMenus', filter, limit])
          return [
            { namaMenu: 'Soto Ayam', _sum: { jumlah: 2, subtotal: 20000 } },
            { namaMenu: 'Penyetan Lele', _sum: { jumlah: 1, subtotal: 15000 } },
          ]
        },
      },
    )

    const expectedFilter = {
      startDate: '2026-12-01',
      endDate: '2026-12-18',
      sumberData: 'chat',
    }
    assert.deepEqual(calls, [
      ['penjualan', expectedFilter],
      ['pengeluaran', expectedFilter],
      ['topMenus', expectedFilter, 5],
    ])
    assert.deepEqual(result.balance, {
      pemasukan: 35000,
      pengeluaran: 74000,
      selisih: -39000,
    })
    assert.equal(result.totalNota, 1)
    assert.equal(result.averageOrderValue, 35000)
    assert.deepEqual(result.topMenus, [
      { rank: 1, name: 'Soto Ayam', sold: 2, revenue: 20000 },
      { rank: 2, name: 'Penyetan Lele', sold: 1, revenue: 15000 },
    ])
    assert.equal(result.totalReturned, 3)
  })

  test('executeReadTool menerapkan default Joi untuk args undefined dan menolak null dengan InvariantError', async () => {
    const store = createStore()
    let capturedFilter = null
    const deps = {
      ...store.deps,
      findAllPenjualan: async (filter) => {
        capturedFilter = filter
        return []
      },
      findAllPengeluaran: async () => [],
      findTopMenus: async () => [],
    }

    const result = await executeReadTool('get_transactions', undefined, 'owner', deps)
    assert.deepEqual(capturedFilter, {
      startDate: undefined,
      endDate: undefined,
      sumberData: undefined,
    })
    assert.deepEqual(result, {
      periode: { startDate: null, endDate: null },
      balance: { pemasukan: 0, pengeluaran: 0, selisih: 0 },
      totalNota: 0,
      averageOrderValue: 0,
      topMenus: [],
      totalReturned: 0,
      transactions: [],
    })

    await assert.rejects(
      executeReadTool('get_transactions', null, 'owner', deps),
      (err) => err instanceof InvariantError,
    )
  })

  test('get_sentiment_summary menghitung dominan dan tie-breaking ke netral', async () => {
    const dominant = await executeReadTool('get_sentiment_summary', {}, 'staff', {
      findAllUlasan: async () => [
        { sentimen: 'positif', rating: 5 },
        { sentimen: 'positif', rating: 4 },
        { sentimen: 'negatif', rating: 2 },
      ],
    })
    assert.equal(dominant.dominantSentiment, 'positif')
    assert.equal(dominant.total, 3)

    const tied = await executeReadTool('get_sentiment_summary', {}, 'staff', {
      findAllUlasan: async () => [
        { sentimen: 'positif', rating: 5 },
        { sentimen: 'negatif', rating: 1 },
      ],
    })
    assert.equal(tied.dominantSentiment, 'netral')

    const empty = await executeReadTool('get_sentiment_summary', {}, 'staff', {
      findAllUlasan: async () => [{ sentimen: null, rating: null }],
    })
    assert.equal(empty.dominantSentiment, null)
  })
})
