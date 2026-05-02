import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { dashboardService } from '../services/dashboardService'
import { courseService } from '../services/courseService'
import { useAuth } from '../context/AuthContext'
import { FiBookOpen, FiUsers, FiAward, FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function ProfessorDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [dashData, coursesData] = await Promise.all([
        dashboardService.getProfessorDashboard(),
        courseService.getMyCourses(),
      ])
      setData(dashData)
      setCourses(coursesData)
    } catch (error) {
      toast.error('Erreur lors du chargement')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (courseId) => {
    if (!window.confirm('Etes-vous sur de vouloir supprimer ce cours ?')) return
    try {
      await courseService.deleteCourse(courseId)
      setCourses(prev => prev.filter(c => c.id !== courseId))
      toast.success('Cours supprime')
    } catch (error) {
      toast.error('Erreur lors de la suppression')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const stats = [
    { label: 'Cours crees', value: data?.course_count || 0, icon: FiBookOpen, color: 'bg-blue-100 text-blue-600' },
    { label: 'Etudiants inscrits', value: data?.student_count || 0, icon: FiUsers, color: 'bg-green-100 text-green-600' },
    { label: 'Quiz crees', value: data?.quiz_count || 0, icon: FiAward, color: 'bg-purple-100 text-purple-600' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Professeur</h1>
          <p className="text-gray-600 mt-1">Bienvenue, {user?.full_name}</p>
        </div>
        <Link
          to="/professor/courses/new"
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-primary-700 transition-colors"
        >
          <FiPlus className="h-4 w-4" />
          Nouveau cours
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl border p-6 flex items-center gap-4">
            <div className={`p-3 rounded-lg ${stat.color}`}>
              <stat.icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Mes cours */}
      <div className="bg-white rounded-xl border p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Mes cours</h2>
        {courses.length === 0 ? (
          <div className="text-center py-8">
            <FiBookOpen className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-3">Vous n'avez pas encore cree de cours</p>
            <Link
              to="/professor/courses/new"
              className="text-primary-600 hover:underline text-sm"
            >
              Creer votre premier cours
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-3 text-sm font-medium text-gray-500">Titre</th>
                  <th className="pb-3 text-sm font-medium text-gray-500">Categorie</th>
                  <th className="pb-3 text-sm font-medium text-gray-500">Prix</th>
                  <th className="pb-3 text-sm font-medium text-gray-500">Inscrits</th>
                  <th className="pb-3 text-sm font-medium text-gray-500">Statut</th>
                  <th className="pb-3 text-sm font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {courses.map(course => (
                  <tr key={course.id} className="hover:bg-gray-50">
                    <td className="py-4">
                      <Link to={`/courses/${course.id}`} className="font-medium text-gray-900 hover:text-primary-600">
                        {course.title}
                      </Link>
                    </td>
                    <td className="py-4 text-sm text-gray-500">{course.category || '-'}</td>
                    <td className="py-4 text-sm">{course.price > 0 ? `${course.price} $` : 'Gratuit'}</td>
                    <td className="py-4 text-sm text-gray-500">{course.enrollment_count || 0}</td>
                    <td className="py-4">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        course.is_published
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {course.is_published ? 'Publie' : 'Brouillon'}
                      </span>
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/professor/courses/edit/${course.id}`)}
                          className="p-1.5 text-gray-400 hover:text-primary-600 transition-colors"
                          title="Modifier"
                        >
                          <FiEdit2 className="h-4 w-4" />
                        </button>
                        <Link
                          to={`/professor/quiz/new/${course.id}`}
                          className="p-1.5 text-gray-400 hover:text-green-600 transition-colors"
                          title="Ajouter un quiz"
                        >
                          <FiAward className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(course.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 transition-colors"
                          title="Supprimer"
                        >
                          <FiTrash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
