import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FiBookOpen, FiAward, FiUsers, FiCreditCard } from 'react-icons/fi'

const features = [
  { icon: FiBookOpen, title: 'Cours en ligne', desc: 'Acces a des cours de qualite crees par des professeurs experts.' },
  { icon: FiAward, title: 'Quiz & Evaluations', desc: 'Testez vos connaissances avec des quiz interactifs et obtenez vos scores.' },
  { icon: FiUsers, title: 'Communaute', desc: 'Rejoignez une communaute d\'apprenants et d\'enseignants passionnes.' },
  { icon: FiCreditCard, title: 'Paiement simple', desc: 'Inscrivez-vous aux cours avec un systeme de paiement simple et securise.' },
]

export default function Home() {
  const { isAuthenticated, user } = useAuth()

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Apprenez sans limites
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 mb-8 max-w-3xl mx-auto">
              Decouvrez des cours de qualite, passez des quiz et suivez votre progression sur notre plateforme e-learning.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {isAuthenticated ? (
                <Link
                  to={user?.role === 'professor' ? '/professor/dashboard' : '/student/dashboard'}
                  className="bg-white text-primary-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-100 transition-colors"
                >
                  Aller au Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="bg-white text-primary-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-100 transition-colors"
                  >
                    Commencer gratuitement
                  </Link>
                  <Link
                    to="/courses"
                    className="border-2 border-white text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-white hover:text-primary-600 transition-colors"
                  >
                    Voir les cours
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Pourquoi choisir EduLearn ?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <feature.icon className="h-10 w-10 text-primary-600 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gray-900 text-white py-16">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold mb-4">Pret a commencer ?</h2>
          <p className="text-gray-400 mb-8 text-lg">
            Rejoignez EduLearn en tant qu'etudiant ou professeur et commencez votre parcours d'apprentissage.
          </p>
          <Link
            to="/register"
            className="bg-primary-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-primary-700 transition-colors"
          >
            S'inscrire maintenant
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 text-sm">
          <p>2025 EduLearn - Plateforme E-Learning. Projet academique.</p>
        </div>
      </footer>
    </div>
  )
}
