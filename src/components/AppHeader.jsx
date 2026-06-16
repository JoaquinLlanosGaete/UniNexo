import './AppHeader.css';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { authApi, messagesApi, savedApi } from '../services/api';

export default function AppHeader({ showSearch = true, current = 'home', sticky = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const queryFromUrl = searchParams.get('q') || '';

  const [user, setUser] = useState(null);
  const [messageCount, setMessageCount] = useState(0);
  const [savedCount, setSavedCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState(queryFromUrl);

  const handleSearch = () => {
    const basePath = location.pathname.includes('/marketplace') ? '/marketplace' : '/services';

    if (searchTerm.trim()) {
      navigate(`${basePath}?q=${encodeURIComponent(searchTerm)}`);
    } else {
      navigate(basePath);
    }
  };

  useEffect(() => {
    if (!token) return;

    let mounted = true;

    const forceLogout = () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location = '/login';
    };

    Promise.allSettled([
      authApi.getProfile(token),
      messagesApi.listConversations(token),
      savedApi.list(token),
    ]).then(([profileRes, conversationsRes, savedRes]) => {
      if (!mounted) return;

      if (profileRes.status === 'fulfilled') {
        setUser(profileRes.value);
      } else {
        if (profileRes.reason?.status === 403) {
          forceLogout();
          return;
        }

        const stored = localStorage.getItem('user');
        setUser(stored ? JSON.parse(stored) : null);
      }

      if (conversationsRes.status === 'fulfilled') {
        const conversations = conversationsRes.value.conversations || [];
        setMessageCount(conversations.length);
      }

      if (savedRes.status === 'fulfilled') {
        setSavedCount(savedRes.value.saved?.length || 0);
      }
    });

    return () => {
      mounted = false;
    };
  }, [token]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location = '/';
  };

  const initials = user?.nombre?.slice(0, 2).toUpperCase() || 'US';
  const name = user?.nombre || 'Usuario';
  const isAdmin = user?.rol === 'admin';

  return (
      <nav className={`navbar${sticky ? ' navbar--sticky' : ''}`}>
        {/* LOGO */}
        <div className="navbar__logo">
          <h1 className="navbar__logo-text">
            UNI<span>NEXO</span>
          </h1>
        </div>

        {/* PANEL DERECHO */}
        <div className="navbar__panel">
          {/* BUSCADOR */}
          {showSearch && (
              <div className="navbar__search">
                <div className="navbar__search-box">
                  <input
                      type="text"
                      placeholder="Buscar servicios, materias, habilidades..."
                      className="navbar__search-input"
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  />

                  <button className="navbar__search-btn" onClick={handleSearch}>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2.5}
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                  </button>
                </div>
              </div>
          )}

          {/* ACCIONES */}
          <div className="navbar__actions">
            {/* LINKS */}
            <div className="navbar__links">
              <Link
                  to="/services"
                  className={`navbar__link${current === 'services' ? ' navbar__link--active' : ''}`}
              >
                Servicios
              </Link>

              <Link
                  to="/marketplace"
                  className={`navbar__link${current === 'marketplace' ? ' navbar__link--active' : ''}`}
              >
                Marketplace
              </Link>
            </div>

            {/* DERECHA */}
            <div className="navbar__right">
              {token ? (
                  <>
                    {/* Mensajes */}
                    <button className="navbar__icon-btn" onClick={() => navigate('/messages')}>
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12 3 7.582 7.03 4 12 4s9 3.582 9 8z"
                        />
                      </svg>

                      <span className="navbar__badge navbar__badge--messages">{messageCount}</span>
                    </button>

                    {/* Guardados */}
                    <button className="navbar__icon-btn" onClick={() => navigate('/saved')}>
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2.2}
                            d="M6 5a2 2 0 012-2h8a2 2 0 012 2v15l-6-3.5L6 20V5z"
                        />
                      </svg>

                      <span className="navbar__badge navbar__badge--saved">{savedCount}</span>
                    </button>

                    {/* Panel admin */}
                    {isAdmin && (
                        <button className="navbar__panel-btn" onClick={() => navigate('/admin')}>
                          Panel
                        </button>
                    )}

                    {/* Perfil */}
                    <button className="navbar__profile-btn" onClick={() => navigate('/profile')}>
                      <div className="navbar__avatar">{initials}</div>
                      <span className="navbar__username">{name}</span>
                    </button>

                    {/* Logout */}
                    <button className="navbar__logout-btn" onClick={handleLogout}>
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h5a2 2 0 012 2v1"
                        />
                      </svg>
                    </button>
                  </>
              ) : (
                  <button className="navbar__login-btn" onClick={() => navigate('/login')}>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 14a4 4 0 100-8 4 4 0 000 8zm-7 7a7 7 0 0114 0"
                      />
                    </svg>

                    <span className="navbar__login-text">Iniciar sesión</span>
                  </button>
              )}
            </div>
          </div>
        </div>
      </nav>
  );
}