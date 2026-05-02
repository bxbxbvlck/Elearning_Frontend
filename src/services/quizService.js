import api from './api'

export const quizService = {
  async getQuizzesByCourse(courseId) {
    const response = await api.get(`/quizzes/course/${courseId}`)
    return response.data
  },

  async getQuiz(id) {
    const response = await api.get(`/quizzes/${id}`)
    return response.data
  },

  async createQuiz(data) {
    const response = await api.post('/quizzes', data)
    return response.data
  },

  async addQuestion(quizId, data) {
    const response = await api.post(`/quizzes/${quizId}/questions`, data)
    return response.data
  },

  async submitQuiz(quizId, answers) {
    const response = await api.post(`/quizzes/${quizId}/submit`, { answers })
    return response.data
  },

  async getResults(quizId) {
    const response = await api.get(`/quizzes/${quizId}/results`)
    return response.data
  },

  async getMyResults() {
    const response = await api.get('/quizzes/results/me')
    return response.data
  },
}
