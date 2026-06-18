import './AppHeader.css';
import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { authApi, messagesApi, savedApi } from '../services/api';

let globalPrevPage = null;

export default function AppHeader({ showSearch = true, current = 'home', sticky = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const [user, setUser] = useState(null);
  const [messageCount, setMessageCount] = useState(0);
  const [savedCount, setSavedCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');
  const [searchHidden, setSearchHidden] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const lastScrollY = useRef(0);
  const servicesRef = useRef(null);
  const marketplaceRef = useRef(null);
  const [barStyle, setBarStyle] = useState({ left: 0, width: 0, opacity: 0 });
  const profileRef = useRef(null);

  useEffect(() => {
    setSearchTerm(searchParams.get('q') || '');
  }, [searchParams]);

  const handleSearch = () => {
    const basePath = location.pathname.includes('/marketplace') ? '/marketplace' : '/services';
    if (searchTerm.trim()) {
      navigate(`${basePath}?q=${encodeURIComponent(searchTerm)}`);
    } else {
      navigate(basePath);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      const prevPage = globalPrevPage;

      if (current === 'services' && servicesRef.current) {
        const el = servicesRef.current;
        if (prevPage === 'marketplace' && marketplaceRef.current) {
          const prev = marketplaceRef.current;
          setBarStyle({ left: prev.offsetLeft, width: prev.offsetWidth, opacity: 1, transition: 'none' });
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              setBarStyle({ left: el.offsetLeft, width: el.offsetWidth, opacity: 1, transition: 'left 0.3s ease, width 0.3s ease, opacity 0.3s ease' });
            });
          });
        } else {
          setBarStyle({ left: el.offsetLeft, width: el.offsetWidth, opacity: 0, transition: 'none' });
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              setBarStyle({ left: el.offsetLeft, width: el.offsetWidth, opacity: 1, transition: 'opacity 0.4s ease' });
            });
          });
        }
      } else if (current === 'marketplace' && marketplaceRef.current) {
        const el = marketplaceRef.current;
        if (prevPage === 'services' && servicesRef.current) {
          const prev = servicesRef.current;
          setBarStyle({ left: prev.offsetLeft, width: prev.offsetWidth, opacity: 1, transition: 'none' });
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              setBarStyle({ left: el.offsetLeft, width: el.offsetWidth, opacity: 1, transition: 'left 0.3s ease, width 0.3s ease, opacity 0.3s ease' });
            });
          });
        }
        else {
          setBarStyle({ left: el.offsetLeft, width: el.offsetWidth, opacity: 0, transition: 'none' });
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              setBarStyle({ left: el.offsetLeft, width: el.offsetWidth, opacity: 1, transition: 'opacity 0.4s ease' });
            });
          });
        }
      } else {
        setBarStyle(prev => ({ ...prev, opacity: 0, transition: 'opacity 0.3s ease' }));
      }

      globalPrevPage = current;
    }, 0);

    return () => clearTimeout(timeout);
  }, [current]);

  useEffect(() => {
    // Al cambiar de página, resetear el estado
    setNavHidden(false);
    setSearchHidden(false);

    const handleScroll = () => {
      const currentY = window.scrollY;

      if (current === 'home') {
        if (currentY > lastScrollY.current && currentY > 80) {
          setNavHidden(true);
        } else {
          setNavHidden(false);
        }
        setSearchHidden(currentY > 100);
      }

      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [current]);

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
        if (profileRes.reason?.status === 403) { forceLogout(); return; }
        const stored = localStorage.getItem('user');
        setUser(stored ? JSON.parse(stored) : null);
      }

      if (conversationsRes.status === 'fulfilled') {
        setMessageCount(conversationsRes.value.conversations?.length || 0);
      }

      if (savedRes.status === 'fulfilled') {
        setSavedCount(savedRes.value.saved?.length || 0);
      }
    });

    return () => { mounted = false; };
  }, [token]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location = '/';
  };

  const initials = user?.nombre?.slice(0, 2).toUpperCase() || 'US';
  const name     = user?.nombre || 'Usuario';
  const isAdmin  = user?.rol === 'admin';
  const profileImage = user?.foto_perfil; // Extraemos la foto de perfil

  return (
      <nav className={`navbar${sticky ? ' navbar--sticky' : ''}${navHidden ? ' navbar--hidden' : ''}`}>

        {/* LOGO */}
        <div className="navbar__logo">
          <h1
              className="navbar__logo-text"
              style={{ cursor: 'pointer' }}
              onClick={() => {
                if (location.pathname === '/') {
                  const scrollToTop = () => {
                    const start = window.scrollY;
                    const duration = 600;
                    const startTime = performance.now();

                    const animate = (currentTime) => {
                      const elapsed = currentTime - startTime;
                      const progress = Math.min(elapsed / duration, 1);
                      const ease = 1 - Math.pow(1 - progress, 3);
                      window.scrollTo(0, start * (1 - ease));
                      if (progress < 1) requestAnimationFrame(animate);
                    };

                    requestAnimationFrame(animate);
                  };
                  scrollToTop();
                } else {
                  navigate('/');
                }
              }}
          >
            UNI<span>NEXO</span>
          </h1>
        </div>

        {/* PANEL */}
        <div className="navbar__panel">

          {/* ZONA 1: Buscador */}
          {showSearch && (
              <div
                  className="navbar__search"
                  style={{
                    pointerEvents: searchHidden ? 'none' : 'auto',
                  }}
              >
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
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </button>
                </div>
              </div>
          )}

          {/* ZONA 2: Links */}
          <div className="navbar__links">
            <Link
                ref={servicesRef}
                to="/services"
                className={`navbar__link${current === 'services' ? ' navbar__link--active' : ''}`}
            >Servicios</Link>
            <Link
                ref={marketplaceRef}
                to="/marketplace"
                className={`navbar__link${current === 'marketplace' ? ' navbar__link--active' : ''}`}
            >Marketplace</Link>

            <span
                style={{
                  position: 'absolute',
                  bottom: '-8px',
                  left: barStyle.left,
                  width: barStyle.width,
                  height: '3px',
                  backgroundColor: '#ffffff',
                  borderRadius: '9999px 9999px',
                  opacity: barStyle.opacity,
                  transition: barStyle.transition || 'left 0.3s ease, width 0.3s ease, opacity 0.3s ease',
                  pointerEvents: 'none',
                }}
            />
          </div>

          {/* ZONA 3: Botones de usuario */}
          <div className="navbar__right">
            {token ? (
                <>
                  <button className="navbar__icon-btn" onClick={() => navigate('/messages')}>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12 3 7.582 7.03 4 12 4s9 3.582 9 8z" />
                    </svg>
                    <span className="navbar__badge navbar__badge--messages">{messageCount}</span>
                  </button>

                  <button className="navbar__icon-btn" onClick={() => navigate('/saved')}>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M6 5a2 2 0 012-2h8a2 2 0 012 2v15l-6-3.5L6 20V5z" />
                    </svg>
                    <span className="navbar__badge navbar__badge--saved">{savedCount}</span>
                  </button>

                  {isAdmin && (
                      <button className="navbar__panel-btn" onClick={() => navigate('/admin')}>Panel</button>
                  )}

                  <button className="navbar__profile-btn" onClick={() => navigate('/profile')}>
                    <div
                        className="navbar__avatar"
                        style={profileImage ? { padding: 0, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' } : {}}
                    >
                      {profileImage ? (
                          <img src={profileImage} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                          initials
                      )}
                    </div>
                    <span className="navbar__username">{name}</span>
                  </button>

                  <button className="navbar__logout-btn" onClick={handleLogout}>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h5a2 2 0 012 2v1" />
                    </svg>
                  </button>
                </>
            ) : (
                <button className="navbar__login-btn" onClick={() => navigate('/login')}>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14a4 4 0 100-8 4 4 0 000 8zm-7 7a7 7 0 0114 0" />
                  </svg>
                  <span className="navbar__login-text">Iniciar sesión</span>
                </button>
            )}
          </div>

        </div>
      </nav>
  );
}