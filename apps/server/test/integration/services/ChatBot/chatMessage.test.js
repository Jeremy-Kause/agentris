import { after, before, beforeEach, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'

import { resetChatCircuitBreaker } from '../../../../src/services/ChatBot/utils/aiChatClient.js'
import { createChatMessageHandlers } from '../../../../src/services/ChatBot/controller/chatMessageController.js'
import { createChatToolsHandlers } from '../../../../src/services/ChatBot/controller/chatToolsController.js'
import { DRAFT_TTL_MS } from '../../../../src/services/ChatBot/utils/draftFormatter.js'
import { createRes, invokeHandler } from '../../../helpers/httpMock.js'
import {
  MENUS,
  OWNER,
  STAFF,
  createMockAIServer,
  createStore,
  send,
  withTimeout,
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

describe('POST /api/chat', () => {
  test('balasan biasa tersimpan satu baris dengan intent, status, dan durasi', async () => {
    const store = createStore()
    const { res } = await send(store, 'halo')

    assert.equal(res.statusCode, 200)
    assert.equal(res.body.data.reply, 'Halo! Ada yang bisa dibantu?')
    assert.equal(store.logs.length, 1)

    const [log] = store.logs
    assert.equal(log.userId, OWNER.id)
    assert.equal(log.pesanUser, 'halo')
    assert.equal(log.intent, 'di_luar_konteks')
    assert.equal(log.confidence, 0.91)
    assert.equal(log.responseType, 'reply')
    assert.equal(log.status, 'sukses')
    assert.equal(log.balasanAi, 'Halo! Ada yang bisa dibantu?')
    assert.equal(typeof log.durasiMs, 'number')
  })

  test('draft transaksi disimpan di chat_logs dengan status pending', async () => {
    const store = createStore()
    const { res } = await send(store, 'belanja')
    const { confirmation } = res.body.data

    assert.equal(res.statusCode, 200)
    assert.match(confirmation.actionId, /^ACT-[0-9A-Z]{8}$/)
    assert.equal(confirmation.status, 'pending')
    assert.equal(confirmation.title, 'Tambah catatan pengeluaran?')

    const [log] = store.logs
    assert.equal(log.actionId, confirmation.actionId)
    assert.equal(log.intent, 'pengeluaran')
    assert.equal(log.responseType, 'confirmation')
    assert.equal(log.statusKonfirmasi, 'pending')
    assert.equal(log.draftPayload.tool, 'create_pengeluaran')
    assert.equal(log.draftPayload.payload.total, 74000)
  })

  test('AI timeout: 504 AI_TIMEOUT dan tercatat gagal', async () => {
    const store = createStore()
    const { res } = await withTimeout(100, () => send(store, 'lambat'))

    assert.equal(res.statusCode, 504)
    assert.equal(res.body.status, 'error')
    assert.equal(res.body.data.code, 'AI_TIMEOUT')
    assert.doesNotMatch(res.body.message, /AI Service|HTTP|ms\b/)

    const [log] = store.logs
    assert.equal(log.status, 'gagal')
    assert.equal(log.kodeError, 'AI_TIMEOUT')
    assert.equal(log.responseType, 'error')
    assert.equal(log.balasanAi, res.body.message)
  })

  test('kuota AI habis: 503 AI_QUOTA_EXCEEDED dan tercatat', async () => {
    const store = createStore()
    const { res } = await send(store, 'kuota')

    assert.equal(res.statusCode, 503)
    assert.equal(res.body.status, 'error')
    assert.equal(res.body.data.code, 'AI_QUOTA_EXCEEDED')
    assert.equal(store.logs[0].kodeError, 'AI_QUOTA_EXCEEDED')
  })

  test('AI bermasalah: 503 AI_UNAVAILABLE dan tercatat', async () => {
    const store = createStore()
    const { res } = await send(store, 'rusak')

    assert.equal(res.statusCode, 503)
    assert.equal(res.body.status, 'error')
    assert.equal(res.body.data.code, 'AI_UNAVAILABLE')
    assert.equal(store.logs[0].status, 'gagal')
  })

  test('error lain diteruskan ke error handler dan tetap tercatat', async () => {
    const store = createStore()
    store.deps.sendChatToAI = async () => {
      throw new Error('bug')
    }
    const { res, thrownError } = await send(store, 'halo')

    assert.equal(thrownError?.message, 'bug')
    assert.equal(res.statusCode, 500)
    assert.equal(res.body.status, 'error')
    assert.equal(store.logs[0].kodeError, 'SERVER_ERROR')
  })

  test('gagal menulis log tidak menggagalkan balasan', async () => {
    const store = createStore()
    store.deps.createChatLog = async () => {
      throw new Error('database mati')
    }
    const originalError = console.error
    console.error = () => {}
    try {
      const { res } = await send(store, 'halo')
      assert.equal(res.statusCode, 200)
    } finally {
      console.error = originalError
    }
  })
})

describe('GET /api/chat/history', () => {
  test('riwayat milik pengguna, terbaru dulu, dengan pagination', async () => {
    const store = createStore()
    await send(store, 'halo')
    store.advance(1000)
    await send(store, 'belanja')
    store.advance(1000)
    await send(store, 'rusak')
    await send(store, 'halo', STAFF)

    const { getChatHistory } = createChatMessageHandlers(store.deps)
    const { res } = await invokeHandler(getChatHistory, {
      user: OWNER,
      validate: { page: 1, limit: 2 },
    })

    const { chats, pagination } = res.body.data
    assert.equal(res.statusCode, 200)
    assert.deepEqual(pagination, { page: 1, limit: 2, total: 3, totalPages: 2 })
    assert.deepEqual(
      chats.map((chat) => chat.pesanUser),
      ['rusak', 'belanja'],
    )
    assert.equal(chats[0].status, 'gagal')
    assert.equal(chats[0].kodeError, 'AI_UNAVAILABLE')
    assert.equal(typeof chats[0].id, 'string')
    assert.equal(chats[1].confirmation.status, 'pending')

    const page2 = await invokeHandler(getChatHistory, {
      user: OWNER,
      validate: { page: 2, limit: 2 },
    })
    assert.deepEqual(
      page2.res.body.data.chats.map((chat) => chat.pesanUser),
      ['halo'],
    )
  })

  test('draft pending yang kedaluwarsa tampil sebagai expired', async () => {
    const store = createStore()
    await send(store, 'belanja')
    store.advance(DRAFT_TTL_MS + 1)

    const { getChatHistory } = createChatMessageHandlers(store.deps)
    const { res } = await invokeHandler(getChatHistory, {
      user: OWNER,
      validate: { page: 1, limit: 20 },
    })
    assert.equal(res.body.data.chats[0].confirmation.status, 'expired')
  })
})

describe('chatToolsController', () => {
  test('chatToolsController menolak WRITE tool, role tidak sah, dan tool tak dikenal', async () => {
    const { executeReadTool: runToolHandler, getToolsManifest: manifestHandler } =
      createChatToolsHandlers({
        findActiveMenus: async () => MENUS,
      })

    const manifestRes = createRes()
    manifestHandler({}, manifestRes)
    assert.equal(manifestRes.statusCode, 200)
    assert.equal(manifestRes.body.data.tools.length, 5)

    const writeAttempt = await invokeHandler(runToolHandler, {
      body: { tool: 'create_penjualan', arguments: {}, userRole: 'owner' },
    })
    assert.equal(writeAttempt.res.statusCode, 403)
    assert.equal(writeAttempt.res.body.status, 'fail')

    const roleAttempt = await invokeHandler(runToolHandler, {
      body: { tool: 'get_menus', arguments: {}, userRole: 'guest' },
    })
    assert.equal(roleAttempt.res.statusCode, 403)

    const unknownAttempt = await invokeHandler(runToolHandler, {
      body: { tool: 'get_recap', arguments: {}, userRole: 'owner' },
    })
    assert.equal(unknownAttempt.res.statusCode, 404)

    const invalidDateAttempt = await invokeHandler(runToolHandler, {
      body: {
        tool: 'get_transactions',
        arguments: { startDate: '2026-12-20', endDate: '2026-12-10' },
        userRole: 'owner',
      },
    })
    assert.equal(invalidDateAttempt.res.statusCode, 400)
    assert.equal(invalidDateAttempt.res.body.status, 'fail')

    const okAttempt = await invokeHandler(runToolHandler, {
      body: { tool: 'get_menus', arguments: {}, userRole: 'staff' },
    })
    assert.equal(okAttempt.res.statusCode, 200)
    assert.equal(okAttempt.res.body.data.result.total, 3)
  })
})
