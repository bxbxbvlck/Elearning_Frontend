import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { courseService } from '../services/courseService'
import { quizService } from '../services/quizService'
import { useAuth } from '../context/AuthContext'
import { FiBookOpen, FiPlay, FiClock, FiUser, FiDollarSign, FiCheckCircle, FiList } from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function CourseDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()
  const [course, setCourse] = useState(null)
  const [lessons, setLessons] = useState([])
  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [enrolled, setEnrolled] = useState(false)

  useEffect(() => {
    loadCourse()
  }, [id])

  const loadCourse = async () => {
    try {
      const courseData = await courseService.getCourse(id)
      setCourse(courseData.course)
      setLessons(courseData.lessons || [])
      setEnrolled(courseData.enrolled || false)
      try {
        const quizData = await quizService.getQuizzesByCourse(id)
        setQuizzes(quizData)
      } catch {
        // no quizzes
      }
    } catch (error) {
      toast.error('Erreur lors du chargement du cours')
      navigate('/courses')
    } finally {
      setLoading(false)
    }
  }

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      toast.error('Connectez-vous pour vous inscrire')
      navigate('/login')
      return
    }
    if (course.price > 0) {
      navigate(`/student/payment/${course.id}`)
      return
    }
    try {
      await courseService.enrollCourse(course.id)
      setEnrolled(true)
      toast.success('Inscription au cours reussie !')
    } catch (error) {
      toast.error(error.response?.data?.error || 'Erreur lors de l\'inscription')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!course) return null

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl p-8 text-white mb-8">
        <div className="max-w-3xl">
          {course.category && (
            <span className="bg-white/20 text-sm px-3 py-1 rounded-full">{course.category}</span>
          )}
          <h1 className="text-3xl md:text-4xl font-bold mt-4 mb-4">{course.title}</h1>
          <p className="text-primary-100 text-lg mb-6">{course.description}</p>
          <div className="flex flex-wrap items-center gap-6 text-sm text-primary-200">
            <div className="flex items-center gap-2">
              <FiUser className="h-4 w-4" />
              <span>{course.professor_name || 'Professeur'}</span>
            </div>
            <div className="flex items-center gap-2">
              <FiList className="h-4 w-4" />
              <span>{lessons.length} lecon(s)</span>
            </div>
            <div className="flex items-center gap-2">
              <FiBookOpen className="h-4 w-4" />
              <span>{quizzes.length} quiz</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contenu */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Contenu du cours</h2>
            {lessons.length === 0 ? (
              <p className="text-gray-500">Aucune lecon pour le moment.</p>
            ) : (
              <div className="space-y-3">
                {lessons.map((lesson, index) => (
                  <div key={lesson.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50">
                    <div className="flex-shrink-0 w-8 h-8 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{lesson.title}</h3>
                    </div>
                    {enrolled && (
                      <FiPlay className="h-4 w-4 text-primary-600" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quiz */}
          {enrolled && quizzes.length > 0 && (
            <div className="bg-white rounded-xl border p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Quiz disponibles</h2>
              <div className="space-y-3">
                {quizzes.map(quiz => (
                  <Link
                    key={quiz.id}
                    to={`/student/quiz/${quiz.id}`}
                    className="flex items-center justify-between p-4 rounded-lg border hover:border-primary-300 hover:bg-primary-50 transition-colors"
                  >
                    <div>
                      <h3 className="font-medium text-gray-900">{quiz.title}</h3>
                      <p className="text-sm text-gray-500">{quiz.description}</p>
                    </div>
                    <FiPlay className="h-5 w-5 text-primary-600" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Lecon visible si inscrit */}
          {enrolled && lessons.length > 0 && (
            <div className="bg-white rounded-xl border p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Lecons</h2>
              <div className="space-y-6">
                {lessons.map((lesson, index) => (
                  <div key={lesson.id} className="border-b pb-6 last:border-0">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      Lecon {index + 1} : {lesson.title}
                    </h3>
                    <div className="text-gray-700 whitespace-pre-wrap">{lesson.content}</div>
                    {lesson.video_url && (
                      <a href={lesson.video_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 mt-3 text-primary-600 hover:underline text-sm">
                        <FiPlay className="h-4 w-4" /> Voir la video
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div>
          <div className="bg-white rounded-xl border p-6 sticky top-24">
            <div className="text-center mb-6">
              <div className="text-3xl font-bold text-gray-900 mb-1">
                {course.price > 0 ? `${course.price} $` : 'Gratuit'}
              </div>
            </div>

            {enrolled ? (
              <div className="flex items-center justify-center gap-2 text-green-600 bg-green-50 py-3 rounded-lg font-medium">
                <FiCheckCircle className="h-5 w-5" />
                <span>Inscrit</span>
              </div>
            ) : user?.role === 'professor' ? (
              <p className="text-center text-gray-500 text-sm">Les professeurs ne peuvent pas s'inscrire aux cours.</p>
            ) : (
              <button
                onClick={handleEnroll}
                className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
              >
                {course.price > 0 ? 'Acheter ce cours' : 'S\'inscrire gratuitement'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
