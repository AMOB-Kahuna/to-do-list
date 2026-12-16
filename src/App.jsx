import { AuthProvider } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeProvider';
import { Route, Routes } from 'react-router-dom';
import { SigninPage } from './pages/SigninPage';
import { SignupPage } from './pages/SignupPage';
import { WorkspacePage } from './pages/WorkspacePage';
import { ProtectedRoute } from './utils/ProtectedRoute';

function AppRoutes() {
  return (
    <Routes>
      <Route path='/' element={<ProtectedRoute />}>
        <Route index element={<WorkspacePage />} />
      </Route>
      <Route path='signin' element={<SigninPage />} />
      <Route path='signup' element={<SignupPage />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <AppRoutes />
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;