import http from 'node:http'

import { createChatMessageHandlers } from '../../src/services/ChatBot/controller/chatMessageController.js'
import { createChatConfirmationHandlers } from '../../src/services/ChatBot/controller/chatConfirmationController.js'
import { invokeHandler } from './httpMock.js'

export const OWNER = { id: 'USR-001', role: 'owner' }
export const STAFF = { id: 'USR-002', role: 'staff' }

export const EXPENSE_CALL = {
  type: 'tool_call',
  reply: 'Mohon konfirmasi catatan pengeluaran berikut.',
  intent: 'pengeluaran',
  confidence: 0.92,
  tool: {
    name: 'create_pengeluaran',
    arguments: {
      tanggal: '2026-12-18',
      items: [{ item: 'Ayam 2 kg', harga: 74000 }],
    },
  },
}

export const MENUS = [
  { idMenu: 'M-SOTO', namaMenu: 'Soto Ayam', kategori: 'Soto', harga: 10000 },
  { idMenu: 'M-LELE', namaMenu: 'Penyetan Lele', kategori: 'Penyetan', harga: 15000 },
  { idMenu: 'M-TEH', namaMenu: 'Teh Es', kategori: 'Minuman', harga: 3000 },
]

export const incomeCall = (items, unmatchedItems, sumberPesanan = 'GoFood') => ({
  type: 'tool_call',
  reply: 'Mohon konfirmasi catatan pemasukan berikut.',
  intent: 'pemasukan',
  confidence: 0.9,
  tool: {
    name: 'create_penjualan',
    arguments: { tanggal: '2026-12-18', sumberPesanan, items },
  },
  ...(unmatchedItems && { unmatchedItems }),
})

// AI Service tiruan: perilakunya ditentukan oleh isi pesan.
export function createMockAIServer(mockKey) {
  const server = http.createServer(async (req, res) => {
    let body = ''
    for await (const chunk of req) body += chunk
    const { text } = JSON.parse(body)

    const send = (status, data) => {
      res.writeHead(status, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify(data))
    }

    if (req.headers['x-api-key'] !== mockKey) return send(401, {})
    if (req.url === '/sentiment') {
      return send(200, { results: [{ id: 'U1', sentiment: 'positif', confidence: 0.9 }] })
    }

    switch (text) {
      case 'lambat':
        setTimeout(() => send(200, { type: 'reply', reply: 'Telat' }), 400)
        return
      case 'kuota':
        return send(429, {
          error: { code: 'QUOTA_EXCEEDED', message: 'Kuota habis' },
        })
      case 'rusak':
        return send(503, {
          error: { code: 'INTERNAL_ERROR', message: 'Gangguan' },
        })
      case 'aneh':
        return send(200, { type: 'lain' })
      case 'belanja':
        return send(200, EXPENSE_CALL)
      case 'jual':
        return send(
          200,
          incomeCall(
            [{ menuId: 'M-SOTO', quantity: 2 }],
            [{ name: 'penyetan lele', quantity: 1 }],
          ),
        )
      case 'jual umum':
        return send(
          200,
          incomeCall([{ menuId: 'M-SOTO', quantity: 2 }], undefined, 'Umum'),
        )
      case 'jual asing':
        return send(200, incomeCall([], [{ name: 'nasi kucing', quantity: 3 }]))
      case 'jual rusak':
        return send(200, incomeCall([], [{ name: 'nasi kucing', quantity: 0 }]))
      default:
        return send(200, {
          type: 'reply',
          reply: 'Halo! Ada yang bisa dibantu?',
          intent: 'di_luar_konteks',
          confidence: 0.91,
        })
    }
  })

  return {
    server,
    async start() {
      await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
      return `http://127.0.0.1:${server.address().port}`
    },
    close() {
      server.closeAllConnections()
      server.close()
    },
  }
}

export const withTimeout = async (timeoutMs, fn) => {
  const previous = process.env.AI_SERVICE_TIMEOUT_MS
  process.env.AI_SERVICE_TIMEOUT_MS = String(timeoutMs)
  try {
    return await fn()
  } finally {
    if (previous === undefined) delete process.env.AI_SERVICE_TIMEOUT_MS
    else process.env.AI_SERVICE_TIMEOUT_MS = previous
  }
}

// Pengganti tabel chat_logs dan repository di memori.
export function createStore() {
  const logs = []
  const saved = []
  let seq = 0n
  let clock = Date.parse('2026-12-18T03:00:00.000Z')

  const deps = {
    now: () => clock,
    async createChatLog(data) {
      if (data.actionId && logs.some((log) => log.actionId === data.actionId)) {
        throw Object.assign(new Error('duplikat'), { code: 'P2002' })
      }
      seq += 1n
      const log = {
        id: seq,
        actionId: null,
        intent: null,
        confidence: null,
        responseType: 'reply',
        statusKonfirmasi: 'none',
        draftPayload: null,
        refTransaksiId: null,
        status: 'sukses',
        kodeError: null,
        durasiMs: null,
        createdAt: new Date(clock),
        ...data,
      }
      logs.push(log)
      return log
    },
    async findChatByActionId(actionId) {
      return logs.find((log) => log.actionId === actionId) ?? null
    },
    async updateChatConfirmationStatus(actionId, fromStatus, toStatus, data = {}) {
      const log = logs.find(
        (item) => item.actionId === actionId && item.statusKonfirmasi === fromStatus,
      )
      if (!log) return false
      Object.assign(log, data, { statusKonfirmasi: toStatus })
      return true
    },
    async findChatHistory(userId, { skip, take }) {
      return logs
        .filter((log) => log.userId === userId)
        .sort((a, b) => b.createdAt - a.createdAt || Number(b.id - a.id))
        .slice(skip, skip + take)
    },
    async countChatLogs(userId) {
      return logs.filter((log) => log.userId === userId).length
    },
    async createPengeluaran(records) {
      saved.push(...records)
      return records
    },
    async findActiveMenusByIds(ids) {
      return MENUS.filter((menu) => ids.includes(menu.idMenu))
    },
    async createPenjualan(record) {
      saved.push(record)
      return record
    },
  }

  return {
    logs,
    saved,
    deps,
    advance(ms) {
      clock += ms
    },
  }
}

export async function send(store, text, user = OWNER) {
  const { sendMessage } = createChatMessageHandlers(store.deps)
  return invokeHandler(sendMessage, { user, body: { text } })
}

export async function confirm(store, actionId, decision, user = OWNER, payload) {
  const { confirmAction } = createChatConfirmationHandlers(store.deps)
  return invokeHandler(confirmAction, {
    user,
    body: { actionId, decision, payload },
  })
}
