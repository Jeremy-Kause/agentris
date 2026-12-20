import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '@/apis/axiosClient'
import {
  confirmChatRequest,
  getChatHistoryRequest,
  sendChatRequest,
} from '@/apis/chatApi'
import { useAlert } from '@/hooks/useAlert'
import { notifyTransactionsChanged } from '@/utils/transactionEvents'
import {
  extractChatDates,
  matchesDateFilter,
  toWibDateKey,
} from '../utils/chatDate'

const HISTORY_PAGE_SIZE = 20
const CHAT_OVERLAY_STATE_KEY = '__agentrisChatOverlay'

let messageSeq = 0
let chatOverlaySeq = 0
const nextId = (prefix) => {
  messageSeq += 1
  return `${prefix}-${Date.now()}-${messageSeq}`
}

function getChatOverlayToken(state) {
  if (!state || typeof state !== 'object') return null
  return typeof state[CHAT_OVERLAY_STATE_KEY] === 'string'
    ? state[CHAT_OVERLAY_STATE_KEY]
    : null
}

function getLocationTarget(location) {
  return {
    pathname: location.pathname,
    search: location.search,
    hash: location.hash,
  }
}

function getChatErrorMessage(error) {
  const status = error?.response?.status
  if (status === 404) {
    return 'Asisten AI belum aktif di server.'
  }
  if (status === 503) {
    return 'Layanan AI sedang tidak tersedia.'
  }
  return getErrorMessage(error, 'Pesan belum terkirim.')
}

function shouldOfferManual(error) {
  const status = error?.response?.status
  const code = error?.response?.data?.data?.code
  return (
    !error?.response ||
    status === 404 ||
    status >= 500 ||
    (typeof code === 'string' && code.startsWith('AI_'))
  )
}

function toHistoryMessages(chats) {
  return [...chats].reverse().flatMap((chat) => {
    const createdAt = chat.createdAt ?? new Date().toISOString()
    const dateKey = toWibDateKey(createdAt)
    return [
      {
        id: `user-${chat.id}`,
        role: 'user',
        content: chat.pesanUser,
        fromHistory: true,
        createdAt,
        dateKey,
      },
      {
        id: `assistant-${chat.id}`,
        role: 'assistant',
        fromHistory: true,
        content: chat.balasanAi,
        confirmation: chat.confirmation ?? null,
        isError: chat.status === 'gagal',
        retryText: chat.status === 'gagal' ? chat.pesanUser : null,
        offerManual: chat.status === 'gagal',
        createdAt,
        dateKey,
      },
    ]
  })
}

export function useChatBot() {
  const location = useLocation()
  const navigate = useNavigate()
  const [openEntryToken, setOpenEntryToken] = useState(null)
  const isOpen =
    openEntryToken !== null &&
    getChatOverlayToken(location.state) === openEntryToken
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([])
  const [dateFilter, setDateFilter] = useState('semua')
  const { alert, showSuccess, clearAlert } = useAlert()
  const [isSending, setIsSending] = useState(false)
  const [focusRequest, setFocusRequest] = useState(null)
  const [history, setHistory] = useState({ status: 'idle', page: 0, totalPages: 0 })
  const [scrollRequest, setScrollRequest] = useState(null)
  const historyRequestRef = useRef(null)
  const loadedChatIdsRef = useRef(new Set())
  const previousLocationRef = useRef(location)
  const staleChatEntriesRef = useRef(new Set())

  useEffect(() => {
    const previousLocation = previousLocationRef.current
    const previousToken = getChatOverlayToken(previousLocation.state)
    const currentToken = getChatOverlayToken(location.state)

    if (previousToken && previousToken !== currentToken) {
      staleChatEntriesRef.current.add(previousToken)
    }

    if (currentToken && staleChatEntriesRef.current.has(currentToken)) {
      staleChatEntriesRef.current.delete(currentToken)
      navigate(-1)
    }

    previousLocationRef.current = location
  }, [location, navigate])

  const loadHistoryPage = async (page) => {
    const data = await getChatHistoryRequest({ page, limit: HISTORY_PAGE_SIZE })
    const fresh = data.chats.filter((chat) => !loadedChatIdsRef.current.has(chat.id))
    fresh.forEach((chat) => loadedChatIdsRef.current.add(chat.id))
    setMessages((prev) => [...toHistoryMessages(fresh), ...prev])
    setHistory({ status: 'ready', page, totalPages: data.pagination.totalPages })
    if (page > 1 && fresh.length > 0) {
      setScrollRequest({ messageId: `assistant-${fresh[0].id}`, page })
    }
  }

  const ensureHistory = () => {
    if (!historyRequestRef.current) {
      setHistory((prev) => ({ ...prev, status: 'loading' }))
      historyRequestRef.current = loadHistoryPage(1).catch(() => {
        setHistory((prev) => ({ ...prev, status: 'error' }))
      })
    }
    return historyRequestRef.current
  }

  const retryHistory = () => {
    if (messages.length > 0 || history.status !== 'error') return
    historyRequestRef.current = null
    ensureHistory()
  }

  const loadOlderHistory = async () => {
    if (history.status !== 'ready' || history.page >= history.totalPages) return
    setHistory((prev) => ({ ...prev, status: 'loading-older' }))
    try {
      await loadHistoryPage(history.page + 1)
    } catch {
      setHistory((prev) => ({ ...prev, status: 'ready' }))
    }
  }

  const close = useCallback(({ restoreHistory = true } = {}) => {
    setFocusRequest(null)
    const token = openEntryToken
    setOpenEntryToken(null)

    if (
      restoreHistory &&
      token &&
      getChatOverlayToken(location.state) === token
    ) {
      staleChatEntriesRef.current.add(token)
      navigate(-1)
    }
  }, [location.state, navigate, openEntryToken])

  const openHistoryEntry = () => {
    chatOverlaySeq += 1
    const token = `chat-${Date.now()}-${chatOverlaySeq}`
    const currentState =
      location.state && typeof location.state === 'object' && !Array.isArray(location.state)
        ? location.state
        : {}

    setOpenEntryToken(token)
    navigate(getLocationTarget(location), {
      state: { ...currentState, [CHAT_OVERLAY_STATE_KEY]: token },
    })
  }

  const toggleOpen = () => {
    if (isOpen) {
      close()
      return
    }

    setFocusRequest(null)
    ensureHistory()
    openHistoryEntry()
  }

  const fillInput = (example = '') => {
    setInput(example)
    setFocusRequest({
      at: Date.now(),
      selectFrom: example ? example.indexOf(' ') + 1 : null,
    })
  }

  const openChat = (example = '') => {
    if (example) setInput(example)
    setFocusRequest({
      at: Date.now(),
      selectFrom: example ? example.indexOf(' ') + 1 : null,
    })
    ensureHistory()
    if (!isOpen) openHistoryEntry()
  }

  const appendAssistant = (content, extra = {}) => {
    const createdAt = new Date().toISOString()
    setMessages((prev) => [
      ...prev,
      {
        id: nextId('assistant'),
        role: 'assistant',
        content,
        createdAt,
        dateKey: toWibDateKey(createdAt),
        ...extra,
      },
    ])
  }

  const handleSend = async (text, { replaceErrorId = null } = {}) => {
    const trimmed = String(text ?? '').trim().slice(0, 500)
    if (!trimmed || isSending) return

    const createdAt = new Date().toISOString()
    const dateKey = toWibDateKey(createdAt)

    // Bila sedang menyaring tanggal yang tidak mencakup hari ini, kembalikan ke semua agar pesan baru langsung terlihat.
    if (dateFilter !== 'semua' && !matchesDateFilter(dateKey, dateFilter)) {
      setDateFilter('semua')
    }

    setMessages((prev) => {
      const cleaned = replaceErrorId
        ? prev.filter((msg) => msg.id !== replaceErrorId)
        : prev
      if (replaceErrorId) return cleaned
      return [
        ...cleaned,
        {
          id: nextId('user'),
          role: 'user',
          content: trimmed,
          createdAt,
          dateKey,
        },
      ]
    })

    if (!replaceErrorId) setInput('')
    setIsSending(true)

    try {
      await ensureHistory()
      const data = await sendChatRequest(trimmed)
      appendAssistant(data.reply, {
        confirmation: data.confirmation ?? null,
        steps: Array.isArray(data.steps) ? data.steps : undefined,
      })
    } catch (error) {
      appendAssistant(getChatErrorMessage(error), {
        isError: true,
        retryText: trimmed,
        offerManual: shouldOfferManual(error),
      })
    } finally {
      setIsSending(false)
    }
  }

  const handleRetryMessage = (errorMessageId, retryText) => {
    if (!retryText || isSending) return
    void handleSend(retryText, { replaceErrorId: errorMessageId })
  }

  const handleSuggestionSelect = (suggestion) => {
    if (!suggestion) return
    if (typeof suggestion === 'string') {
      void handleSend(suggestion)
      return
    }
    if (suggestion.kind === 'write') {
      fillInput(suggestion.text)
      return
    }
    void handleSend(suggestion.text)
  }

  const updateConfirmation = useCallback((messageId, changes) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId
          ? { ...msg, confirmation: { ...msg.confirmation, ...changes } }
          : msg,
      ),
    )
  }, [])

  const setConfirmationStatus = useCallback(
    (messageId, status) => updateConfirmation(messageId, { status }),
    [updateConfirmation],
  )

  const handleConfirmExpire = useCallback(
    (messageId) => {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId && msg.confirmation?.status === 'pending'
            ? { ...msg, confirmation: { ...msg.confirmation, status: 'expired' } }
            : msg,
        ),
      )
    },
    [],
  )

  const handleConfirmDecision = async (messageId, approved, payload) => {
    const target = messages.find((msg) => msg.id === messageId)
    if (!target?.confirmation || target.confirmation.status !== 'pending') {
      return { ok: false }
    }

    setConfirmationStatus(messageId, 'processing')

    try {
      const data = await confirmChatRequest(
        target.confirmation.actionId,
        approved ? 'approved' : 'rejected',
        approved ? payload : undefined,
      )
      if (data.status === 'approved') {
        notifyTransactionsChanged()
        showSuccess(
          target.confirmation.tool === 'create_pengeluaran'
            ? 'Pengeluaran berhasil dicatat.'
            : 'Pemasukan berhasil dicatat.',
        )
      }
      updateConfirmation(messageId, {
        status: data.status,
        ...(data.summary ? { summary: data.summary } : {}),
      })
      if (data.reply) appendAssistant(data.reply)
      return { ok: true }
    } catch (error) {
      const status = error?.response?.status
      if (status === 404) {
        setConfirmationStatus(messageId, 'expired')
        return { ok: false, status }
      }
      if (status === 409) {
        const message = getChatErrorMessage(error)
        // 409 karena harga menu berubah dikembalikan ke form; 409 "sudah diproses" jadi status final.
        if (payload && /harga/i.test(message)) {
          setConfirmationStatus(messageId, 'pending')
          return { ok: false, status, message }
        }
        setConfirmationStatus(messageId, 'already_processed')
        return { ok: false, status }
      }
      setConfirmationStatus(messageId, 'pending')
      const message = getChatErrorMessage(error)
      if (payload && status === 400) {
        return { ok: false, status, message }
      }
      appendAssistant(message, { isError: true })
      return { ok: false, status }
    }
  }

  const availableDates = useMemo(() => extractChatDates(messages), [messages])

  const filteredMessages = useMemo(() => {
    if (dateFilter === 'semua') return messages
    return messages.filter((msg) => matchesDateFilter(msg.dateKey, dateFilter))
  }, [dateFilter, messages])

  return {
    isOpen,
    toggleOpen,
    openChat,
    close,
    focusRequest,
    input,
    setInput,
    messages,
    filteredMessages,
    dateFilter,
    setDateFilter,
    availableDates,
    isSending,
    handleSend,
    handleRetryMessage,
    handleSuggestionSelect,
    handleConfirmDecision,
    handleConfirmExpire,
    history: {
      status: history.status,
      hasMore: history.status === 'ready' && history.page < history.totalPages,
      canRetry: history.status === 'error' && messages.length === 0,
    },
    loadOlderHistory,
    retryHistory,
    scrollRequest,
    alert,
    clearAlert,
  }
}
