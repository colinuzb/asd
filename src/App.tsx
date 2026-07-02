import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyOTP from './pages/VerifyOTP';
import Profile from './pages/Profile';
import ContentPage from './pages/ContentPage';
import PostCreate from './pages/PostCreate';
import PostDetail from './pages/PostDetail';
import PostEdit from './pages/PostEdit';
import Notifications from './pages/Notifications';
import Admin from './pages/Admin';

export default function App() {
  const initialize = useAuthStore((s) => s.initialize);

  useEffect(() => {
    const cleanup = initialize();
    return cleanup;
  }, []);

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />
        <Route path="/profile/:username" element={<Profile />} />
        <Route path="/design" element={<ContentPage />} />
        <Route path="/game" element={<ContentPage />} />
        <Route path="/news" element={<ContentPage />} />
        <Route
          path="/post/create"
          element={<ProtectedRoute><PostCreate /></ProtectedRoute>}
        />
        <Route path="/post/:id" element={<PostDetail />} />
        <Route
          path="/post/:id/edit"
          element={<ProtectedRoute><PostEdit /></ProtectedRoute>}
        />
        <Route
          path="/notifications"
          element={<ProtectedRoute><Notifications /></ProtectedRoute>}
        />
        <Route
          path="/admin"
          element={<ProtectedRoute><Admin /></ProtectedRoute>}
        />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}
