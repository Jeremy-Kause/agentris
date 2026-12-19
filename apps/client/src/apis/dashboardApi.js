import { api } from '@/apis/axiosClient'

export async function getDashboardRequest({ period = 'minggu', startDate, endDate } = {}) {
  const params = { period }
  if (period === 'custom') {
    if (startDate) params.startDate = startDate
    if (endDate) params.endDate = endDate
  }
  const response = await api.get('/dashboard', { params })
  return response.data.data
}
