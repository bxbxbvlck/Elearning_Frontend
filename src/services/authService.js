import api from './api'

export const authService = {
  async register(email, password, fullName, role) {
    const response = await api.post('/auth/register', { email, password, full_name: fullName, role })
    return response.data
  },

  async login(email, password) {
    const response = await api.post('/auth/login', { email, password })
    return response.data
  },

  async getProfile() {
    const response = await api.get('/auth/profile')
    return response.data
  },

  async logout() {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
  },
}
