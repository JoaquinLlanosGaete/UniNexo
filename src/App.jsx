import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { authApi } from './services/api';
import Loginv1 from './pages/Login/Login.jsx';
import Register from './pages/Register';
import Homev1 from './pages/Home/Home.jsx';
import Services from './pages/Services/Services.jsx';
import Marketplace from './pages/Marketplace/Marketplace.jsx';
import Profile from './pages/Profile/Profile.jsx';
import ServiceDetails from './pages/ServiceDetails';
import ProductDetails from './pages/ProductDetails/ProductDetails.jsx';
import Saved from './pages/Saved';
import PublishService from './pages/PublishService';
import PublishProduct from './pages/PublishProduct';
import Messages from './pages/Messages/Messages.jsx';
import Admin from './pages/Admin';
import VerifyEmail from './pages/VerifyEmail';

const SESSION_CHECK_ROUTES = ['/saved', '/publish-service', '/publish-product', '/edit-service', '/edit-product', '/messages', '/profile', '/admin', '/users'];

function RequireAuth({ children }) {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  useEffect(() => {
    let mounted = true;

    const forceLogout = () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login', { replace: true });
    };

    const check = async () => {
      if (!token) {
        forceLogout();
        return;
      }

      try {
        await authApi.getProfile(token);
        if (!mounted) return;
        setAllowed(true);
      } catch (err) {
        if (!mounted) return;
        if (err?.status === 403 || err?.message === 'User account is not active') {
          forceLogout();
          return;
        }
        forceLogout();
      } finally {
        if (mounted) setReady(true);
      }
    };

    check();

    return () => {
      mounted = false;
    };
  }, [navigate, token]);

  if (!ready) {
    return (
        <div className="min-h-screen bg-white flex items-center justify-center text-gray-700">
          Verificando sesión<span className="loading-dots"><span>.</span><span>.</span><span>.</span></span>
        </div>
    );  }

  return allowed ? children : null;
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function SessionGuard() {
  const location = useLocation();
  const navigate = useNavigate();
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  useEffect(() => {
    if (!token) return;

    let mounted = true;

    const forceLogout = () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login', { replace: true });
    };

    const shouldCheck = SESSION_CHECK_ROUTES.some((route) => location.pathname.startsWith(route));

    if (!shouldCheck) return undefined;

    const checkSession = async () => {
      try {
        await authApi.getProfile(token);
      } catch (err) {
        if (!mounted) return;
        if (err?.status === 403 || err?.message === 'User account is not active') {
          forceLogout();
        }
      }
    };

    checkSession();

    const intervalId = window.setInterval(checkSession, 30000);

    return () => {
      mounted = false;
      window.clearInterval(intervalId);
    };
  }, [location.pathname, navigate, token]);

  return null;
}

function App() {
  return (
      <BrowserRouter>
        <SessionGuard />
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Homev1 />} />

          <Route path="/login" element={<Loginv1 />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:id" element={<ServiceDetails />} />

          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/products/:id" element={<ProductDetails />} />

          <Route path="/saved" element={<RequireAuth><Saved /></RequireAuth>} />

          {/* Rutas para crear publicaciones */}
          <Route path="/publish-service" element={<RequireAuth><PublishService /></RequireAuth>} />
          <Route path="/publish-product" element={<RequireAuth><PublishProduct /></RequireAuth>} />

          {/* 2. Nuevas rutas para editar publicaciones usando los mismos componentes */}
          <Route path="/edit-service/:id" element={<RequireAuth><PublishService /></RequireAuth>} />
          <Route path="/edit-product/:id" element={<RequireAuth><PublishProduct /></RequireAuth>} />

          <Route path="/messages" element={<RequireAuth><Messages /></RequireAuth>} />

          <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
          <Route path="/users/:id" element={<RequireAuth><Profile /></RequireAuth>} />
          <Route path="/admin" element={<RequireAuth><Admin /></RequireAuth>} />
        </Routes>
      </BrowserRouter>
  );
}

export default App;