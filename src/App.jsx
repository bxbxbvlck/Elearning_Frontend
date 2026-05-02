import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import PrivateRoute from './components/PrivateRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import CourseList from './pages/CourseList'
import CourseDetail from './pages/CourseDetail'
import StudentDashboard from './pages/StudentDashboard'
import ProfessorDashboard from './pages/ProfessorDashboard'
import CourseForm from './pages/CourseForm'
import CreateQuiz from './pages/CreateQuiz'
import TakeQuiz from './pages/TakeQuiz'
import Payment from './pages/Payment'

export default function App() {
  return (
    <Layout>
      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/courses" element={<CourseList />} />
        <Route path="/courses/:id" element={<CourseDetail />} />

        {/* Student */}
        <Route path="/student/dashboard" element={
          <PrivateRoute role="student"><StudentDashboard /></PrivateRoute>
        } />
        <Route path="/student/quiz/:id" element={
          <PrivateRoute role="student"><TakeQuiz /></PrivateRoute>
        } />
        <Route path="/student/payment/:courseId" element={
          <PrivateRoute role="student"><Payment /></PrivateRoute>
        } />

        {/* Professor */}
        <Route path="/professor/dashboard" element={
          <PrivateRoute role="professor"><ProfessorDashboard /></PrivateRoute>
        } />
        <Route path="/professor/courses/new" element={
          <PrivateRoute role="professor"><CourseForm /></PrivateRoute>
        } />
        <Route path="/professor/courses/edit/:id" element={
          <PrivateRoute role="professor"><CourseForm /></PrivateRoute>
        } />
        <Route path="/professor/quiz/new/:courseId" element={
          <PrivateRoute role="professor"><CreateQuiz /></PrivateRoute>
        } />
      </Routes>
    </Layout>
  )
}
