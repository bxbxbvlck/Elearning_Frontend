import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { quizService } from '../services/quizService'
import { courseService } from '../services/courseService'
import { FiSave, FiPlus, FiTrash2, FiArrowLeft } from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function CreateQuiz() {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [quiz, setQuiz] = useState({ title: '', description: '', time_limit: 10 })
  const [quizId, setQuizId] = useState(null)
  const [questions, setQuestions] = useState([])
  const [saving, setSaving] = useState(false)
  const [newQuestion, setNewQuestion] = useState({
    question_text: '',
    options: ['', '', '', ''],
    correct_answer: '',
    points: 1,
  })

  useEffect(() => {
    loadCourse()
  }, [courseId])

  const loadCourse = async () => {
    try {
      const data = await courseService.getCourse(courseId)
      setCourse(data.course)
    } catch {
      toast.error('Cours introuvable')
      navigate('/professor/dashboard')
    }
  }

  const handleSaveQuiz = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const data = await quizService.createQuiz({ ...quiz, course_id: courseId })
      setQuizId(data.id)
      toast.success('Quiz cree ! Ajoutez des questions.')
    } catch (error) {
      toast.error(error.response?.data?.error || 'Erreur lors de la creation')
    } finally {
      setSaving(false)
    }
  }

  const handleOptionChange = (index, value) => {
    setNewQuestion(prev => {
      const options = [...prev.options]
      options[index] = value
      return { ...prev, options }
    })
  }

  const handleAddQuestion = async (e) => {
    e.preventDefault()
    if (!newQuestion.correct_answer) {
      toast.error('Selectionnez la bonne reponse')
      return
    }
    try {
      const data = await quizService.addQuestion(quizId, newQuestion)
      setQuestions(prev => [...prev, data])
      setNewQuestion({ question_text: '', options: ['', '', '', ''], correct_answer: '', points: 1 })
      toast.success('Question ajoutee')
    } catch (error) {
      toast.error('Erreur lors de l\'ajout')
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

      <h1 className="text-2xl font-bold text-gray-900 mb-2">Creer un quiz</h1>
      {course && (
        <p className="text-gray-600 mb-8">Pour le cours : <strong>{course.title}</strong></p>
      )}

      {/* Formulaire quiz */}
      {!quizId ? (
        <form onSubmit={handleSaveQuiz} className="bg-white rounded-xl border p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Titre du quiz</label>
            <input
              type="text"
              value={quiz.title}
              onChange={(e) => setQuiz(p => ({ ...p, title: e.target.value }))}
              className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
              placeholder="Ex: Quiz - Chapitre 1"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={quiz.description}
              onChange={(e) => setQuiz(p => ({ ...p, description: e.target.value }))}
              rows={3}
              className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none resize-none"
              placeholder="Description du quiz..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Duree (minutes)</label>
            <input
              type="number"
              value={quiz.time_limit}
              onChange={(e) => setQuiz(p => ({ ...p, time_limit: Number(e.target.value) }))}
              min={1}
              max={180}
              className="w-32 px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 bg-primary-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-primary-700 transition-colors disabled:opacity-50"
          >
            <FiSave className="h-4 w-4" />
            {saving ? 'Creation...' : 'Creer le quiz'}
          </button>
        </form>
      ) : (
        <div className="space-y-6">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-green-800">
            Quiz "{quiz.title}" cree. Ajoutez des questions ci-dessous.
          </div>

          {/* Questions existantes */}
          {questions.length > 0 && (
            <div className="space-y-3">
              {questions.map((q, index) => (
                <div key={q.id} className="bg-white rounded-xl border p-4">
                  <p className="font-medium text-gray-900">
                    <span className="text-primary-600">Q{index + 1}.</span> {q.question_text}
                    <span className="text-sm text-gray-400 ml-2">({q.points} pts)</span>
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {q.options.map((opt, i) => (
                      <div key={i} className={`text-sm px-3 py-1.5 rounded ${
                        opt === q.correct_answer ? 'bg-green-100 text-green-700 font-medium' : 'bg-gray-50 text-gray-600'
                      }`}>
                        {opt}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Nouvelle question */}
          <form onSubmit={handleAddQuestion} className="bg-white rounded-xl border p-6 space-y-5">
            <h3 className="font-semibold text-gray-900">Nouvelle question</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Question</label>
              <input
                type="text"
                value={newQuestion.question_text}
                onChange={(e) => setNewQuestion(p => ({ ...p, question_text: e.target.value }))}
                className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                placeholder="Entrez la question..."
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Options (cliquez sur la bonne reponse)</label>
              <div className="space-y-2">
                {newQuestion.options.map((opt, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setNewQuestion(p => ({ ...p, correct_answer: p.options[index] }))}
                      className={`flex-shrink-0 w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-medium transition-colors ${
                        newQuestion.correct_answer === opt && opt
                          ? 'border-green-500 bg-green-500 text-white'
                          : 'border-gray-300 text-gray-400 hover:border-green-400'
                      }`}
                    >
                      {String.fromCharCode(65 + index)}
                    </button>
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => handleOptionChange(index, e.target.value)}
                      className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                      placeholder={`Option ${String.fromCharCode(65 + index)}`}
                      required
                    />
                  </div>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Points</label>
              <input
                type="number"
                value={newQuestion.points}
                onChange={(e) => setNewQuestion(p => ({ ...p, points: Number(e.target.value) }))}
                min={1}
                className="w-24 px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
              />
            </div>
            <button
              type="submit"
              className="flex items-center gap-2 bg-green-600 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-green-700 transition-colors"
            >
              <FiPlus className="h-4 w-4" />
              Ajouter la question
            </button>
          </form>

          <button
            onClick={() => navigate('/professor/dashboard')}
            className="bg-primary-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-primary-700 transition-colors"
          >
            Terminer
          </button>
        </div>
      )}
    </div>
  )
}
