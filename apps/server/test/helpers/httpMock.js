import errorHandler from '../../src/middlewares/error.js'

export function createRes() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code
      return this
    },
    json(payload) {
      this.body = payload
      return this
    },
  }
}

// Meniru perilaku Express 5 yang meneruskan error handler async ke middleware errorHandler.
export async function invokeHandler(handler, req) {
  const res = createRes()
  let thrownError = null

  try {
    await handler(req, res)
  } catch (error) {
    thrownError = error
    const originalError = console.error
    console.error = () => {}
    try {
      errorHandler(error, req, res, () => {})
    } finally {
      console.error = originalError
    }
  }

  return { res, thrownError }
}
