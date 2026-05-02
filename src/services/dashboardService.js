import api from './api'

export const dashboardService = {
  async getStudentDashboard() {
    const response = await api.get('/dashboard/student')
    return response.data
  },

  async getProfessorDashboard() {
    const response = await api.get('/dashboard/professor')
    return response.data
  },
}
