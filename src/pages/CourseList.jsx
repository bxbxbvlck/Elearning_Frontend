import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { courseService } from '../services/courseService'
import { FiSearch, FiBookOpen, FiUser, FiDollarSign } from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function CourseList() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    loadCourses()
  }, [])

  const loadCourses = async () => {
    try {
      const data = await courseService.getAllCourses()
      setCourses(data)
    } catch (error) {
      toast.error('Erreur lors du chargement des cours')
    } finally {
      setLoading(false)
    }
  }

  const filteredCourses = courses.filter(course =>
    course.title.toLowerCase().includes(search.toLowerCase()) ||
    course.category?.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Catalogue des cours</h1>
        <div className="relative max-w-md">
          <FiSearch className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un cours..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
          />
        </div>
      </div>

      {filteredCourses.length === 0 ? (
        <div className="text-center py-20">
          <FiBookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">Aucun cours trouve</h3>
          <p className="text-gray-500 mt-1">Aucun cours ne correspond a votre recherche.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map(course => (
            <Link
              key={course.id}
              to={`/courses/${course.id}`}
              className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="h-48 bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                <FiBookOpen className="h-16 w-16 text-white opacity-50" />
              </div>
              <div className="p-6">
                {course.category && (
                  <span className="text-xs font-medium text-primary-600 bg-primary-50 px-2 py-1 rounded-full">
                    {course.category}
                  </span>
                )}
                <h3 className="text-lg font-semibold text-gray-900 mt-2 mb-2">{course.title}</h3>
                <p className="text-gray-600 text-sm line-clamp-2 mb-4">{course.description}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center text-sm text-gray-500">
                    <FiUser className="h-4 w-4 mr-1" />
                    <span>{course.professor_name || 'Professeur'}</span>
                  </div>
                  <div className="flex items-center text-lg font-bold text-primary-600">
                    {course.price > 0 ? (
                      <><FiDollarSign className="h-4 w-4" />{course.price}</>
                    ) : (
                      <span className="text-green-600 text-sm font-medium">Gratuit</span>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
