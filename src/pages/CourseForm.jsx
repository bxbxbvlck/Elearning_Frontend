import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { courseService } from '../services/courseService'
import { FiSave, FiPlus, FiTrash2, FiArrowLeft } from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function CourseForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)
  const [saving, setSaving] = useState(false)
  const [course, setCourse] = useState({
    title: '',
    description: '',
    category: '',
    price: 0,
    is_published: false,
  })
  const [lessons, setLessons] = useState([])
  const [newLesson, setNewLesson] = useState({ title: '', content: '', video_url: '' })

  useEffect(() => {
    if (isEdit) loadCourse()
  }, [id])

  const loadCourse = async () => {
    try {
      const data = await courseService.getCourse(id)
      setCourse({
        title: data.course.title,
        description: data.course.description,
        category: data.course.category || '',
        price: data.course.price || 0,
        is_published: data.course.is_published,
      })
      setLessons(data.lessons || [])
    } catch {
      toast.error('Cours introuvable')
      navigate('/professor/dashboard')
    }
  }

  const handleCourseChange = (e) => {
    const { name, value, type, checked } = e.target
    setCourse(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (name === 'price' ? Number(value) : value),
    }))
  }

  const handleSaveCourse = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (isEdit) {
        await courseService.updateCourse(id, course)
        toast.success('Cours mis a jour')
      } else {
        const data = await courseService.createCourse(course)
        toast.success('Cours cree avec succes')
        navigate(`/professor/courses/edit/${data.id}`)
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Erreur lors de la sauvegarde')
    } finally {
      setSaving(false)
    }
  }

  const handleAddLesson = async (e) => {
    e.preventDefault()
    if (!id) {
      toast.error('Sauvegardez d\'abord le cours')
      return
    }
    try {
      const data = await courseService.addLesson(id, {
        ...newLesson,
        order_index: lessons.length,
      })
      setLessons(prev => [...prev, data])
      setNewLesson({ title: '', content: '', video_url: '' })
      toast.success('Lecon ajoutee')
    } catch (error) {
      toast.error('Erreur lors de l\'ajout de la lecon')
    }
  }

  const handleDeleteLesson = async (lessonId) => {
    if (!window.confirm('Supprimer cette lecon ?')) return
    try {
      await courseService.deleteLesson(id, lessonId)
      setLessons(prev => prev.filter(l => l.id !== lessonId))
      toast.success('Lecon supprimee')
    } catch {
      toast.error('Erreur lors de la suppression')
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate('/professor/dashboard')}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <FiArrowLeft className="h-4 w-4" />
        Retour au dashboard
      </button>

      <h1 className="text-2xl font-bold text-gray-900 mb-8">
        {isEdit ? 'Modifier le cours' : 'Creer un nouveau cours'}
      </h1>

      {/* Formulaire du cours */}
      <form onSubmit={handleSaveCourse} className="bg-white rounded-xl border p-6 mb-8 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Titre du cours</label>
          <input
            type="text"
            name="title"
            value={course.title}
            onChange={handleCourseChange}
            className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            placeholder="Ex: Introduction a JavaScript"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            name="description"
            value={course.description}
            onChange={handleCourseChange}
            rows={4}
            className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none resize-none"
            placeholder="Decrivez le contenu du cours..."
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Categorie</label>
            <select
              name="category"
              value={course.category}
              onChange={handleCourseChange}
              className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            >
              <option value="">Selectionner...</option>
              <option value="Programmation">Programmation</option>
              <option value="Design">Design</option>
              <option value="Marketing">Marketing</option>
              <option value="Mathematiques">Mathematiques</option>
              <option value="Sciences">Sciences</option>
              <option value="Langues">Langues</option>
              <option value="Business">Business</option>
              <option value="Autre">Autre</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Prix ($)</label>
            <input
              type="number"
              name="price"
              value={course.price}
              onChange={handleCourseChange}
              min={0}
              className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            name="is_published"
            checked={course.is_published}
            onChange={handleCourseChange}
            id="published"
            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
          />
          <label htmlFor="published" className="text-sm text-gray-700">Publier le cours (visible aux etudiants)</label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 bg-primary-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-primary-700 transition-colors disabled:opacity-50"
        >
          <FiSave className="h-4 w-4" />
          {saving ? 'Sauvegarde...' : 'Sauvegarder le cours'}
        </button>
      </form>

      {/* Lecons (seulement en mode edition) */}
      {isEdit && (
        <div className="bg-white rounded-xl border p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Lecons ({lessons.length})</h2>

          {/* Liste des lecons */}
          {lessons.length > 0 && (
            <div className="space-y-3 mb-6">
              {lessons.map((lesson, index) => (
                <div key={lesson.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </span>
                    <div>
                      <h4 className="font-medium text-gray-900">{lesson.title}</h4>
                      <p className="text-sm text-gray-500 line-clamp-1">{lesson.content}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteLesson(lesson.id)}
                    className="p-1.5 text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <FiTrash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Ajout lecon */}
          <form onSubmit={handleAddLesson} className="border-t pt-6 space-y-4">
            <h3 className="font-medium text-gray-900">Ajouter une lecon</h3>
            <input
              type="text"
              value={newLesson.title}
              onChange={(e) => setNewLesson(p => ({ ...p, title: e.target.value }))}
              placeholder="Titre de la lecon"
              className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
              required
            />
            <textarea
              value={newLesson.content}
              onChange={(e) => setNewLesson(p => ({ ...p, content: e.target.value }))}
              placeholder="Contenu de la lecon..."
              rows={4}
              className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none resize-none"
              required
            />
            <input
              type="url"
              value={newLesson.video_url}
              onChange={(e) => setNewLesson(p => ({ ...p, video_url: e.target.value }))}
              placeholder="URL de la video (optionnel)"
              className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            />
            <button
              type="submit"
              className="flex items-center gap-2 bg-green-600 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-green-700 transition-colors"
            >
              <FiPlus className="h-4 w-4" />
              Ajouter la lecon
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
