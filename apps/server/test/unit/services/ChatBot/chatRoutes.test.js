import { describe, test } from 'node:test'
import assert from 'node:assert/strict'

import chatBotRoutes from '../../../../src/services/ChatBot/routes/index.js'

describe('ChatBot routes sanity check', () => {
  test('mendaftarkan endpoint ChatBot dan semua handler memiliki maksimal 3 parameter', () => {
    const routeLayers = chatBotRoutes.stack.filter((layer) => layer.route)
    const paths = routeLayers.map((layer) => ({
      path: layer.route.path,
      methods: Object.keys(layer.route.methods),
    }))

    assert.deepEqual(paths, [
      { path: '/chat', methods: ['post'] },
      { path: '/chat/confirm', methods: ['post'] },
      { path: '/chat/history', methods: ['get'] },
      { path: '/chat/tools', methods: ['get'] },
      { path: '/chat/tools/execute', methods: ['post'] },
    ])

    for (const layer of routeLayers) {
      for (const stackItem of layer.route.stack) {
        assert.ok(
          stackItem.handle.length <= 3,
          `Handler di ${layer.route.path} tidak boleh memiliki 4 parameter`,
        )
      }
    }
  })
})
