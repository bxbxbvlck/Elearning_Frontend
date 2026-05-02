import api from './api'

export const courseService = {
  async getAllCourses() {
    const response = await api.get('/courses')
    return response.data
  },

  async getCourse(id) {
    const response = await api.get(`/courses/${id}`)
    return response.data
  },

  async createCourse(data) {
    const response = await api.post('/courses', data)
    return response.data
  },

  async updateCourse(id, data) {
    const response = await api.put(`/courses/${id}`, data)
    return response.data
  },

  async deleteCourse(id) {
    const response = await api.delete(`/courses/${id}`)
    return response.data
  },

  async getLessons(courseId) {
    const response = await api.get(`/courses/${courseId}/lessons`)
    return response.data
  },

  async addLesson(courseId, data) {
    const response = await api.post(`/courses/${courseId}/lessons`, data)
    return response.data
  },

  async updateLesson(courseId, lessonId, data) {
    const response = await api.put(`/courses/${courseId}/lessons/${lessonId}`, data)
    return response.data
  },

  async deleteLesson(courseId, lessonId) {
    const response = await api.delete(`/courses/${courseId}/lessons/${lessonId}`)
    return response.data
  },

  async enrollCourse(courseId) {
    const response = await api.post(`/courses/${courseId}/enroll`)
    return response.data
  },

  async getEnrolledCourses() {
    const response = await api.get('/courses/enrolled/me')
    return response.data
  },

  async getMyCourses() {
    const response = await api.get('/courses/professor/me')
    return response.data
  },
}
