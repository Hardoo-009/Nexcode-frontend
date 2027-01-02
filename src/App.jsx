import { Routes, Route, Navigate, useLocation } from 'react-router';
import { Toaster } from 'sonner';
import useTheme from './hooks/useTheme';
import Login from './pages/Login';
import Signup from './pages/Signup';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Homepage from './pages/Homepage';
import LandingPage from './pages/LandingPage';
import { useDispatch, useSelector } from 'react-redux';
import { checkAuth } from './authSlice';
import { useEffect } from 'react';
import { connectSocket, disconnectSocket } from './utils/socketClient';
import { Loader2 } from 'lucide-react';
import NexcodeLogo from './components/brand/NexcodeLogo';
import AdminPanel from './components/AdminPanel';
import ProblemPage from './pages/ProblemPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import Admin from './pages/Admin';
import AdminDelete from './components/AdminDelete';
import AdminUpdateEdit from './components/AdminUpdateEdit';
import AdminUpdateList from './components/AdminUpdateList';
import AdminVideo from './components/AdminVideo';
import AdminUpload from './components/AdminUpload';
import AdminManageAdmins from './pages/AdminManageAdmins';
import Pricing from './pages/Pricing';
function App() {
  const dispatch = useDispatch();
  const location = useLocation();
  const { theme } = useTheme();
  const { isAuthenticated, user, isCheckingAuth } = useSelector(
    (state) => state.auth,
  );

  // check initial authentication
  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      connectSocket();
    } else {
      disconnectSocket();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    return () => {
      disconnectSocket();
    };
  }, []);

  if (isCheckingAuth && location.pathname !== '/') {
    const isLight = theme === 'light';
    return (
      <div
        className={`flex min-h-screen flex-col items-center justify-center gap-3.5 ${
          isLight
            ? 'bg-[#f8fafc] text-[#0f172a]'
            : 'bg-[#1b1917] text-[#f0ece6]'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <NexcodeLogo className="h-7 w-7" />
          <span className="font-display text-lg font-semibold tracking-[-0.02em]">
            Nexcode
          </span>
        </div>
        <Loader2
          className={`h-5 w-5 animate-spin ${
            isLight ? 'text-[#1e293b]' : 'text-[#d4c5a3]'
          }`}
          aria-label="Loading"
        />
      </div>
    );
  }

  return (
    <>
      <Toaster
        position="bottom-right"
        theme={theme === 'light' ? 'light' : 'dark'}
        richColors={false}
        closeButton
        duration={4000}
        toastOptions={{
          className: 'nexcode-toast',
          descriptionClassName: 'nexcode-toast-desc',
        }}
      />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route
          path="/problems"
          element={
            isAuthenticated ? <Homepage></Homepage> : <Navigate to="/signup" />
          }
        ></Route>
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/problems" /> : <Login></Login>}
        ></Route>
        <Route
          path="/signup"
          element={isAuthenticated ? <Navigate to="/problems" /> : <Signup></Signup>}
        ></Route>
        <Route
          path="/verify-email"
          element={isAuthenticated ? <Navigate to="/problems" /> : <VerifyEmail />}
        ></Route>
        <Route
          path="/forgot-password"
          element={isAuthenticated ? <Navigate to="/problems" /> : <ForgotPassword />}
        ></Route>
        <Route
          path="/reset-password"
          element={<ResetPassword />}
        ></Route>
        <Route
          path="/admin"
          element={
            isAuthenticated && user?.role === 'admin' ? (
              <Admin />
            ) : (
              <Navigate to="/" />
            )
          }
        />
        <Route
          path="/admin/create"
          element={
            isAuthenticated && user?.role === 'admin' ? (
              <AdminPanel />
            ) : (
              <Navigate to="/" />
            )
          }
        />
        <Route
          path="/admin/delete"
          element={
            isAuthenticated && user?.role === 'admin' ? (
              <AdminDelete />
            ) : (
              <Navigate to="/" />
            )
          }
        />
        <Route
          path="/admin/update"
          element={
            isAuthenticated && user?.role === 'admin' ? (
              <AdminUpdateList />
            ) : (
              <Navigate to="/" />
            )
          }
        />
        <Route
          path="/admin/update/:problemId"
          element={
            isAuthenticated && user?.role === 'admin' ? (
              <AdminUpdateEdit />
            ) : (
              <Navigate to="/" />
            )
          }
        />
        <Route
          path="/admin/video"
          element={
            isAuthenticated && user?.role === 'admin' ? (
              <AdminVideo />
            ) : (
              <Navigate to="/" />
            )
          }
        />
        <Route
          path="/admin/upload/:problemId"
          element={
            isAuthenticated && user?.role === 'admin' ? (
              <AdminUpload />
            ) : (
              <Navigate to="/" />
            )
          }
        />
        <Route
          path="/admin/admins"
          element={
            isAuthenticated && user?.role === 'admin' ? (
              <AdminManageAdmins />
            ) : (
              <Navigate to="/" />
            )
          }
        />
        <Route
          path="/profile"
          element={
            isAuthenticated ? <ProfilePage /> : <Navigate to="/login" />
          }
        />
        <Route
          path="/settings"
          element={
            isAuthenticated ? <SettingsPage /> : <Navigate to="/login" />
          }
        />
        <Route path="/problem/:problemId" element={<ProblemPage />}></Route>
      </Routes>
    </>
  );
}

export default App;
