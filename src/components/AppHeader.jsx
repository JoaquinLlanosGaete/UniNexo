import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { authApi, messagesApi, savedApi } from '../services/api';

export default function AppHeader({ showSearch = true, current = 'home', sticky = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const [user, setUser] = useState(null);
  const [messageCount, setMessageCount] = useState(0);
  const [savedCount, setSavedCount] = useState(0);

  // Estado para el texto del buscador inicializado con la URL
  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');

  // Sincronizar el buscador si cambia la URL externamente
  useEffect(() => {
    setSearchTerm(searchParams.get('q') || '');
  }, [searchParams]);

  // Función para ejecutar la búsqueda
  const handleSearch = () => {
    // Si estamos en el marketplace buscamos ahí, de lo contrario por defecto en servicios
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
      } else if (typeof window !== 'undefined') {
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
      <nav className={`flex flex-col md:flex-row md:items-center w-full bg-white border-b border-gray-100 ${sticky ? 'sticky top-0 z-50' : ''}`}>
        <div className="w-full md:w-[25%] h-16 sm:h-20 md:h-24 flex items-center justify-center bg-white border-b md:border-b-0 md:border-r border-gray-100">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-[#355872] tracking-tighter">
            UNI<span className="text-[#7AAACE]">NEXO</span>
          </h1>
        </div>

        <div
            className="w-full md:w-[75%] flex flex-col md:flex-row md:items-center md:justify-between px-4 md:px-12 py-3 md:py-0 min-h-[112px] md:min-h-[96px]"
            style={{ backgroundColor: '#355872' }}
        >
          {showSearch && (
              <div className="w-full md:w-[38%] md:flex-none pt-0 md:pt-0 md:mr-10">
                <div className="flex bg-white rounded-xl overflow-hidden w-full h-10 md:h-11 shadow-inner">
                  <input
                      type="text"
                      placeholder="Buscar servicios, materias, habilidades..."
                      className="px-4 md:px-5 py-2 w-full text-sm text-black outline-none italic placeholder-gray-400"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  />
                  <button onClick={handleSearch} className="bg-[#7AAACE] px-4 md:px-5 text-white hover:bg-[#6ba9d4] transition-colors flex items-center justify-center shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </button>
                </div>
              </div>
          )}

          <div
              className="w-full md:w-auto md:flex-1 flex flex-col md:flex-row md:items-center md:justify-end gap-3 md:gap-8 pt-3 md:pt-0 text-white text-sm font-medium md:ml-auto"
              style={{ backgroundColor: '#355872', minHeight: '96px' }}
          >
            <div className="hidden md:flex gap-8 mr-12">
              <Link to="/services" className={`hover:opacity-80 transition-opacity ${current === 'services' ? 'font-bold border-b-2 border-white pb-1' : ''}`}>Servicios</Link>
              <Link to="/marketplace" className={`hover:opacity-80 transition-opacity ${current === 'marketplace' ? 'font-bold border-b-2 border-white pb-1' : ''}`}>Marketplace</Link>
            </div>
            <div className="flex items-center justify-between md:justify-end gap-3 md:gap-8 w-full md:w-auto md:ml-auto">
              {token ? (
                  <>
                    <button onClick={() => navigate('/messages')} type="button" className="relative cursor-pointer text-white shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12 3 7.582 7.03 4 12 4s9 3.582 9 8z" />
                      </svg>
                      <span className="absolute -top-1 -right-1 bg-[#7AAACE] text-[10px] font-bold text-[#355872] w-4 h-4 rounded-full flex items-center justify-center">
                    {messageCount}
                  </span>
                    </button>
                    <button onClick={() => navigate('/saved')} type="button" className="relative cursor-pointer text-white shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 md:h-6 md:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M6 5a2 2 0 012-2h8a2 2 0 012 2v15l-6-3.5L6 20V5z" />
                      </svg>
                      <span className="absolute -top-1 -right-1 bg-[#4b779a] text-[10px] font-bold text-white w-4 h-4 rounded-full flex items-center justify-center">
                    {savedCount}
                  </span>
                    </button>
                    {isAdmin ? (
                        <button
                            onClick={() => navigate('/admin')}
                            type="button"
                            className="rounded-xl border border-white/20 px-3 py-2 text-white font-semibold hover:bg-white/10 transition-colors shrink-0"
                        >
                          Panel
                        </button>
                    ) : null}
                    <button onClick={() => navigate('/profile')} type="button" className="flex items-center gap-2.5 pl-4 border-l border-white/20 hover:opacity-80 transition-opacity shrink-0 text-white">
                      <div className="w-8 h-8 bg-white text-[#355872] rounded-full flex items-center justify-center font-bold text-xs shadow-sm">{initials}</div>
                      <span className="hidden md:inline text-sm font-semibold">{name}</span>
                    </button>
                    <button onClick={handleLogout} type="button" className="bg-white text-[#355872] px-3 py-2 rounded-xl font-semibold ml-2 border border-white/30 inline-flex items-center justify-center shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h5a2 2 0 012 2v1" />
                      </svg>
                    </button>
                  </>
              ) : (
                  <button
                      onClick={() => navigate('/login')}
                      type="button"
                      className="flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-2 font-semibold text-white hover:bg-white/15 transition-colors whitespace-nowrap shrink-0"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14a4 4 0 100-8 4 4 0 000 8zm-7 7a7 7 0 0114 0" />
                    </svg>
                    <span className="hidden sm:inline whitespace-nowrap">Iniciar sesión</span>
                  </button>
              )}
            </div>
          </div>
        </div>
      </nav>
  );
}