import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { courseService } from '../services/courseService'
import { paymentService } from '../services/paymentService'
import { FiCreditCard, FiLock, FiCheckCircle } from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function Payment() {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [success, setSuccess] = useState(false)
  const [form, setForm] = useState({
    card_number: '',
    card_holder: '',
    expiry: '',
    cvv: '',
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
      navigate('/courses')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    let { name, value } = e.target
    if (name === 'card_number') {
      value = value.replace(/\D/g, '').slice(0, 16)
      value = value.replace(/(.{4})/g, '$1 ').trim()
    }
    if (name === 'expiry') {
      value = value.replace(/\D/g, '').slice(0, 4)
      if (value.length > 2) value = value.slice(0, 2) + '/' + value.slice(2)
    }
    if (name === 'cvv') {
      value = value.replace(/\D/g, '').slice(0, 3)
    }
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setProcessing(true)
    try {
      await paymentService.processPayment(courseId, {
        amount: course.price,
        payment_method: 'card',
        card_last4: form.card_number.replace(/\s/g, '').slice(-4),
      })
      setSuccess(true)
      toast.success('Paiement effectue avec succes !')
    } catch (error) {
      toast.error(error.response?.data?.error || 'Erreur lors du paiement')
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (success) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <FiCheckCircle className="h-20 w-20 text-green-500 mx-auto mb-6" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Paiement reussi !</h2>
        <p className="text-gray-600 mb-6">Vous etes maintenant inscrit au cours "{course.title}"</p>
        <button
          onClick={() => navigate(`/courses/${courseId}`)}
          className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
        >
          Acceder au cours
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Paiement</h1>
      <p className="text-gray-600 mb-8">Finalisez votre inscription au cours</p>

      {/* Resume */}
      <div className="bg-gray-50 rounded-xl p-4 mb-6 border">
        <h3 className="font-medium text-gray-900">{course?.title}</h3>
        <p className="text-2xl font-bold text-primary-600 mt-1">{course?.price} $</p>
      </div>

      {/* Avertissement simulation */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-6 text-sm text-yellow-800">
        <FiLock className="inline h-4 w-4 mr-1" />
        Ceci est un paiement simule. Aucune transaction reelle ne sera effectuee.
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Numero de carte</label>
          <div className="relative">
            <FiCreditCard className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              name="card_number"
              value={form.card_number}
              onChange={handleChange}
              placeholder="4242 4242 4242 4242"
              className="w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Titulaire de la carte</label>
          <input
            type="text"
            name="card_holder"
            value={form.card_holder}
            onChange={handleChange}
            placeholder="Jean Dupont"
            className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Expiration</label>
            <input
              type="text"
              name="expiry"
              value={form.expiry}
              onChange={handleChange}
              placeholder="MM/AA"
              className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">CVV</label>
            <input
              type="text"
              name="cvv"
              value={form.cvv}
              onChange={handleChange}
              placeholder="123"
              className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={processing}
          className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50"
        >
          {processing ? 'Traitement en cours...' : `Payer ${course?.price} $`}
        </button>
      </form>
    </div>
  )
}
