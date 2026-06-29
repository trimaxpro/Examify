import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import LoadingSpinner from './components/common/LoadingSpinner';
import ProtectedRoute from './components/common/ProtectedRoute';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const BrowseExams = lazy(() => import('./pages/BrowseExams'));
const CreateTest = lazy(() => import('./pages/teacher/CreateTest'));
const MyTests = lazy(() => import('./pages/teacher/MyTests'));
const TestDetail = lazy(() => import('./pages/teacher/TestDetail'));
const TeacherResults = lazy(() => import('./pages/teacher/TeacherResults'));
const StudentDashboard = lazy(() => import('./pages/student/StudentDashboard'));
const ExamRegistration = lazy(() => import('./pages/student/ExamRegistration'));
const ExamInterface = lazy(() => import('./pages/student/ExamInterface'));
const ExamResult = lazy(() => import('./pages/student/ExamResult'));
const HowItWorks = lazy(() => import('./pages/HowItWorks'));
const Features = lazy(() => import('./pages/Features'));
const ForTeachers = lazy(() => import('./pages/ForTeachers'));
const ForStudents = lazy(() => import('./pages/ForStudents'));
const HomePage = lazy(() => import('./pages/HomePage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function App() {
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-background text-foreground">
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-card"><LoadingSpinner size="lg" /></div>}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route path="/teacher/create-test" element={
              <ProtectedRoute role="teacher"><CreateTest /></ProtectedRoute>
            } />
            <Route path="/teacher/tests" element={
              <ProtectedRoute role="teacher"><MyTests /></ProtectedRoute>
            } />
            <Route path="/teacher/test/:id" element={
              <ProtectedRoute role="teacher"><TestDetail /></ProtectedRoute>
            } />
            <Route path="/teacher/result" element={
              <ProtectedRoute role="teacher"><TeacherResults /></ProtectedRoute>
            } />

            <Route path="*" element={
              <ProtectedRoute>
                <div className="h-screen flex flex-col overflow-hidden">
                  <Navbar />
                  <div className="flex-1 overflow-y-auto bg-card">
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/exams" element={<BrowseExams />} />
                      <Route path="/how-it-works" element={<HowItWorks />} />
                      <Route path="/features" element={<Features />} />
                      <Route path="/for-teachers" element={<ForTeachers />} />
                      <Route path="/for-students" element={<ForStudents />} />
                      <Route path="/exam/register/:testId" element={<ExamRegistration />} />
                      <Route path="/exam/test/:submissionId" element={<ExamInterface />} />
                      <Route path="/exam/result/:submissionId" element={<ExamResult />} />

                      <Route path="/student/dashboard" element={
                        <ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>
                      } />
                      <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                  </div>
                  <Footer />
                </div>
              </ProtectedRoute>
            } />
          </Routes>
        </Suspense>
      </div>
    </ThemeProvider>
  );
}

export default App;
