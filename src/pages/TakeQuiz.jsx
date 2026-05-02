import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { quizService } from '../services/quizService'
import { FiClock, FiCheckCircle, FiAlertCircle } from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function TakeQuiz() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [quiz, setQuiz] = useState(null)
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)
  const [timeLeft, setTimeLeft] = useState(null)

  useEffect(() => {
    loadQuiz()
  }, [id])

  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0 || result) return
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer)
          handleSubmit()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [timeLeft, result])

  const loadQuiz = async () => {
    try {
      const data = await quizService.getQuiz(id)
      setQuiz(data.quiz)
      setQuestions(data.questions || [])
      if (data.quiz.time_limit) {
        setTimeLeft(data.quiz.time_limit * 60)
      }
    } catch (error) {
      toast.error('Erreur lors du chargement du quiz')
      navigate(-1)
    } finally {
      setLoading(false)
    }
  }

  const handleAnswer = (questionId, answer) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }))
  }

  const handleSubmit = async (e) => {
    if (e) e.preventDefault()
    if (submitting) return
    setSubmitting(true)
    try {
      const data = await quizService.submitQuiz(id, answers)
      setResult(data)
      toast.success('Quiz soumis avec succes !')
    } catch (error) {
      toast.error(error.response?.data?.error || 'Erreur lors de la soumission')
    } finally {
      setSubmitting(false)
    }
  }

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (result) {
    const percentage = Math.round((result.score / result.total_points) * 100)
    const passed = percentage >= 50
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center">
        <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-6 ${passed ? 'bg-green-100' : 'bg-red-100'}`}>
          {passed ? (
            <FiCheckCircle className="h-12 w-12 text-green-600" />
          ) : (
            <FiAlertCircle className="h-12 w-12 text-red-600" />
          )}
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          {passed ? 'Felicitations !' : 'Dommage !'}
        </h2>
        <p className="text-gray-600 mb-4">
          Vous avez obtenu {result.score} / {result.total_points} points ({percentage}%)
        </p>
        <div className="w-full bg-gray-200 rounded-full h-4 mb-8">
          <div
            className={`h-4 rounded-full ${passed ? 'bg-green-500' : 'bg-red-500'}`}
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
        <button
          onClick={() => navigate(-1)}
          className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
        >
          Retour au cours
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{quiz?.title}</h1>
          <p className="text-gray-600 mt-1">{quiz?.description}</p>
        </div>
        {timeLeft !== null && (
          <div className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-lg font-semibold ${
            timeLeft < 60 ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
          }`}>
            <FiClock className="h-5 w-5" />
            {formatTime(timeLeft)}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {questions.map((question, qIndex) => (
          <div key={question.id} className="bg-white rounded-xl border p-6">
            <h3 className="font-medium text-gray-900 mb-4">
              <span className="text-primary-600 mr-2">Q{qIndex + 1}.</span>
              {question.question_text}
              <span className="text-sm text-gray-400 ml-2">({question.points} pts)</span>
            </h3>
            <div className="space-y-2">
              {question.options.map((option, oIndex) => (
                <label
                  key={oIndex}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    answers[question.id] === option
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name={`question_${question.id}`}
                    value={option}
                    checked={answers[question.id] === option}
                    onChange={() => handleAnswer(question.id, option)}
                    className="text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-gray-700">{option}</span>
                </label>
              ))}
            </div>
          </div>
        ))}

        <div className="flex items-center justify-between bg-white rounded-xl border p-6">
          <span className="text-gray-600">
            {Object.keys(answers).length} / {questions.length} questions repondues
          </span>
          <button
            type="submit"
            disabled={submitting}
            className="bg-primary-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50"
          >
            {submitting ? 'Envoi...' : 'Soumettre le quiz'}
          </button>
        </div>
      </form>
    </div>
  )
}
