import api from './api'

export const paymentService = {
  async processPayment(courseId, paymentData) {
    const response = await api.post('/payments', { course_id: courseId, ...paymentData })
    return response.data
  },

  async getMyPayments() {
    const response = await api.get('/payments/me')
    return response.data
  },
}
