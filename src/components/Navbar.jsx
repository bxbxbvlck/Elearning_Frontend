import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FiBookOpen, FiLogOut, FiUser, FiMenu, FiX } from 'react-icons/fi'
import { useState } from 'react'

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const dashboardLink = user?.role === 'professor'
    ? '/professor/dashboard'
    : '/student/dashboard'

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <FiBookOpen className="h-8 w-8 text-primary-600" />
              <span className="text-xl font-bold text-gray-900">EduLearn</span>
            </Link>
            <div className="hidden md:flex ml-10 space-x-8">
              <Link to="/courses" className="text-gray-600 hover:text-primary-600 px-3 py-2 text-sm font-medium transition-colors">
                Catalogue
              </Link>
              {isAuthenticated && (
                <Link to={dashboardLink} className="text-gray-600 hover:text-primary-600 px-3 py-2 text-sm font-medium transition-colors">
                  Dashboard
                </Link>
              )}
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <FiUser className="h-4 w-4" />
                  <span>{user.full_name}</span>
                  <span className="bg-primary-100 text-primary-700 text-xs px-2 py-0.5 rounded-full">
                    {user.role === 'professor' ? 'Professeur' : 'Etudiant'}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 text-gray-600 hover:text-red-600 px-3 py-2 text-sm font-medium transition-colors"
                >
                  <FiLogOut className="h-4 w-4" />
                  <span>Deconnexion</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-600 hover:text-primary-600 px-3 py-2 text-sm font-medium transition-colors">
                  Connexion
                </Link>
                <Link to="/register" className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors">
                  Inscription
                </Link>
              </>
            )}
          </div>

          <div className="md:hidden flex items-center">
            <button onClick={() => setMobileOpen(!mobileOpen)} className="text-gray-600">
              {mobileOpen ? <FiX className="h-6 w-6" /> : <FiMenu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white border-t">
          <div className="px-4 py-3 space-y-2">
            <Link to="/courses" onClick={() => setMobileOpen(false)} className="block text-gray-600 hover:text-primary-600 py-2">Catalogue</Link>
            {isAuthenticated ? (
              <>
                <Link to={dashboardLink} onClick={() => setMobileOpen(false)} className="block text-gray-600 hover:text-primary-600 py-2">Dashboard</Link>
                <button onClick={() => { handleLogout(); setMobileOpen(false); }} className="block text-red-600 py-2">Deconnexion</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="block text-gray-600 py-2">Connexion</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="block text-primary-600 py-2">Inscription</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
