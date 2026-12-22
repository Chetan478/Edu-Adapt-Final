import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { UserPreferencesProvider } from './context/UserPreferencesContext';
import { AccessibilityProvider } from './context/AccessibilityContext';
import { AITutorProvider } from './context/AITutorContext';
import { useAuth } from './hooks/useAuth';
import { usePreferences } from './hooks/usePreferences';
import AppLayout from './components/layout/AppLayout';

// Auth Pages
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import ForgotPassword from './pages/auth/ForgotPassword';
import Onboarding from './pages/auth/Onboarding';

// 17 Module Pages
import Dashboard from './pages/Dashboard';
import MyCourses from './pages/MyCourses';
import MyMaterials from './pages/MyMaterials';
import AITutor from './pages/AITutor';
import Learn from './pages/Learn';
import EducationalGames from './pages/EducationalGames';
import StudyPlanner from './pages/StudyPlanner';
import AudioStudio from './pages/AudioStudio';
import VideoLessons from './pages/VideoLessons';
import NotesStudio from './pages/NotesStudio';
import Flashcards from './pages/Flashcards';
import ProgressInsights from './pages/ProgressInsights';
import CareerPaths from './pages/CareerPaths';
import Settings from './pages/Settings';
import QuizzesTests from './pages/QuizzesTests';
import PracticeLab from './pages/PracticeLab';
import MindMaps from './pages/MindMaps';
import SubjectWorkspace from './pages/SubjectWorkspace';

function SessionGate({ children }) {
  const { initializing } = useAuth();

  if (initializing) {
    return <p role="status">Checking session...</p>;
  }

  return children;
}

function RequireAuth({ children }) {
  const { user } = useAuth();
  const { profileLoading, profileError, reloadProfile } = usePreferences();

  if (!user?.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (profileLoading) {
    return <p role="status" style={{ padding: 24 }}>Loading your profile...</p>;
  }

  if (profileError) {
    return (
      <div role="alert" style={{ padding: 24 }}>
        <p>{profileError}</p>
        <button type="button" className="btn btn-primary" onClick={reloadProfile}>
          Retry
        </button>{' '}
        <a href="/login">Sign in again</a>
      </div>
    );
  }

  return children;
}

function ProtectedShell({ children }) {
  return (
    <RequireAuth>
      <AppLayout>{children}</AppLayout>
    </RequireAuth>
  );
}

function RootRedirect() {
  const { user } = useAuth();
  return <Navigate to={user?.isAuthenticated ? '/dashboard' : '/login'} replace />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AccessibilityProvider>
        <AuthProvider>
          <UserPreferencesProvider>
            <AITutorProvider>
              <BrowserRouter>
              <SessionGate>
                <Routes>
                  <Route path="/" element={<RootRedirect />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<Signup />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route
                    path="/onboarding"
                    element={
                      <RequireAuth>
                        <Onboarding />
                      </RequireAuth>
                    }
                  />

                  {/* Main Navigation */}
                  <Route path="/dashboard" element={<ProtectedShell><Dashboard /></ProtectedShell>} />
                  <Route path="/courses" element={<ProtectedShell><MyCourses /></ProtectedShell>} />
                  <Route path="/my-learning" element={<ProtectedShell><MyCourses /></ProtectedShell>} />
                  <Route path="/subjects/:subjectSlug" element={<ProtectedShell><SubjectWorkspace /></ProtectedShell>} />
                  <Route path="/materials" element={<ProtectedShell><MyMaterials /></ProtectedShell>} />
                  <Route path="/ai-tutor" element={<ProtectedShell><AITutor /></ProtectedShell>} />
                  <Route path="/learn" element={<ProtectedShell><Learn /></ProtectedShell>} />

                  {/* Study Tools */}
                  <Route path="/games" element={<ProtectedShell><EducationalGames /></ProtectedShell>} />
                  <Route path="/study-planner" element={<ProtectedShell><StudyPlanner /></ProtectedShell>} />
                  <Route path="/audio-studio" element={<ProtectedShell><AudioStudio /></ProtectedShell>} />
                  <Route path="/podcast" element={<ProtectedShell><AudioStudio /></ProtectedShell>} />
                  <Route path="/video-lessons" element={<ProtectedShell><VideoLessons /></ProtectedShell>} />
                  <Route path="/notes-studio" element={<ProtectedShell><NotesStudio /></ProtectedShell>} />
                  <Route path="/flashcards" element={<ProtectedShell><Flashcards /></ProtectedShell>} />

                  {/* Progress & Settings */}
                  <Route path="/progress-insights" element={<ProtectedShell><ProgressInsights /></ProtectedShell>} />
                  <Route path="/career-paths" element={<ProtectedShell><CareerPaths /></ProtectedShell>} />
                  <Route path="/settings" element={<ProtectedShell><Settings /></ProtectedShell>} />

                  {/* Learning & Practice */}
                  <Route path="/quizzes" element={<ProtectedShell><QuizzesTests /></ProtectedShell>} />
                  <Route path="/practice-lab" element={<ProtectedShell><PracticeLab /></ProtectedShell>} />
                  <Route path="/mind-maps" element={<ProtectedShell><MindMaps /></ProtectedShell>} />

                  <Route path="*" element={<RootRedirect />} />
                </Routes>
              </SessionGate>
              </BrowserRouter>
            </AITutorProvider>
          </UserPreferencesProvider>
        </AuthProvider>
      </AccessibilityProvider>
    </ThemeProvider>
  );
}
