import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { dashboardService } from '../services/dashboardService'
import { useAuth } from '../context/AuthContext'
import { FiBookOpen, FiAward, FiTrendingUp, FiClock } from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function StudentDashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboard()
  }, [])

  const loadDashboard = async () => {
    try {
      const dashData = await dashboardService.getStudentDashboard()
      setData(dashData)
    } catch (error) {
      toast.error('Erreur lors du chargement du dashboard')
    } finally {
      setLoading(false)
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
    { label: 'Cours inscrits', value: data?.enrolled_count || 0, icon: FiBookOpen, color: 'bg-blue-100 text-blue-600' },
    { label: 'Quiz completes', value: data?.quiz_count || 0, icon: FiAward, color: 'bg-green-100 text-green-600' },
    { label: 'Score moyen', value: `${data?.avg_score || 0}%`, icon: FiTrendingUp, color: 'bg-purple-100 text-purple-600' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Bienvenue, {user?.full_name}</h1>
        <p className="text-gray-600 mt-1">Voici un apercu de votre progression</p>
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

      {/* Cours inscrits */}
      <div className="bg-white rounded-xl border p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Mes cours</h2>
          <Link to="/courses" className="text-primary-600 text-sm hover:underline">Voir le catalogue</Link>
        </div>
        {data?.enrolled_courses?.length === 0 ? (
          <div className="text-center py-8">
            <FiBookOpen className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Vous n'etes inscrit a aucun cours</p>
            <Link to="/courses" className="text-primary-600 hover:underline text-sm mt-2 inline-block">
              Decouvrir les cours
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data?.enrolled_courses?.map(course => (
              <Link
                key={course.id}
                to={`/courses/${course.id}`}
                className="border rounded-lg p-4 hover:border-primary-300 hover:bg-primary-50 transition-colors"
              >
                <h3 className="font-medium text-gray-900 mb-1">{course.title}</h3>
                <p className="text-sm text-gray-500">{course.category}</p>
                <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary-600 h-2 rounded-full"
                    style={{ width: `${course.progress || 0}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-400 mt-1">{course.progress || 0}% complete</p>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Resultats recents */}
      <div className="bg-white rounded-xl border p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Resultats recents</h2>
        {data?.recent_results?.length === 0 ? (
          <p className="text-gray-500 text-center py-4">Aucun resultat pour le moment</p>
        ) : (
          <div className="space-y-3">
            {data?.recent_results?.map(result => (
              <div key={result.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <div>
                  <h4 className="font-medium text-gray-900">{result.quiz_title}</h4>
                  <p className="text-sm text-gray-500">{new Date(result.submitted_at).toLocaleDateString('fr-FR')}</p>
                </div>
                <div className={`text-lg font-bold ${
                  (result.score / result.total_points) >= 0.5 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {result.score}/{result.total_points}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
