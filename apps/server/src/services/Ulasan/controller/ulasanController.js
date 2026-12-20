import * as ulasanRepository from '../repositories/ulasanRepository.js'
import { analyzeSentiment } from '../utils/sentimentClient.js'
import { publishSentimentJob } from '../utils/sentimentPublisher.js'
import { buildUlasanSummary, formatUlasan } from '../utils/ulasanFormatter.js'
import { NotFoundError } from '../../../exceptions/index.js'
import { parseDateOnly, validateDateRange } from '../../../utils/date.js'
import { generateReviewId } from '../../../utils/idGenerator.js'
import { isRabbitMQEnabled } from '../../../utils/rabbitmq.js'
import response from '../../../utils/response.js'

export function createUlasanHandlers(dependencies = {}) {
  const deps = {
    repository: ulasanRepository,
    analyzeSentiment,
    isRabbitMQEnabled,
    publishSentimentJob,
    ...dependencies,
  }

  const getUlasan = async (req, res) => {
    const filter = req.validate ?? {}
    validateDateRange(filter.startDate, filter.endDate)

    const records = await deps.repository.findAllUlasan(filter)

    return response(res, 200, 'Daftar ulasan berhasil diambil', {
      summary: buildUlasanSummary(records),
      reviews: records.map(formatUlasan),
    })
  }

  const addUlasan = async (req, res) => {
    const { reviews } = req.body

    const drafts = reviews.map((review) => ({
      idUlasan: generateReviewId(),
      sumber: review.sumber,
      namaPelanggan: review.namaPelanggan?.trim() || null,
      rating: review.rating ?? null,
      isiUlasan: review.isiUlasan,
      tanggalUlasan: parseDateOnly(review.tanggal),
    }))

    if (deps.isRabbitMQEnabled()) {
      const records = drafts.map((draft) => ({
        ...draft,
        sentimen: null,
        confidence: null,
      }))

      const created = await deps.repository.createManyUlasan(records)

      try {
        const published = await deps.publishSentimentJob(created)
        if (!published) {
          console.warn('[ulasan] gagal mengirim job sentimen ke RabbitMQ: broker tidak mengonfirmasi')
        }
      } catch (error) {
        console.warn('[ulasan] gagal mengirim job sentimen ke RabbitMQ:', error.message)
      }

      return response(res, 201, `${created.length} ulasan berhasil disimpan`, {
        saved: created.map(formatUlasan),
      })
    }

    const sentiments = await deps.analyzeSentiment(drafts)
    const records = drafts.map((draft) => ({
      ...draft,
      sentimen: sentiments.get(draft.idUlasan)?.sentimen ?? null,
      confidence: sentiments.get(draft.idUlasan)?.confidence ?? null,
    }))

    const created = await deps.repository.createManyUlasan(records)

    return response(res, 201, `${created.length} ulasan berhasil disimpan`, {
      saved: created.map(formatUlasan),
    })
  }

  const deleteUlasan = async (req, res) => {
    const { id } = req.params
    const existing = await deps.repository.findUlasanById(id)
    if (!existing) {
      throw new NotFoundError(`Ulasan '${id}' tidak ditemukan`)
    }

    await deps.repository.deleteUlasanById(id)
    return response(res, 200, 'Ulasan berhasil dihapus')
  }

  return { getUlasan, addUlasan, deleteUlasan }
}

export const { getUlasan, addUlasan, deleteUlasan } = createUlasanHandlers()
