import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { servicesApi } from '../services/api';
import AppHeader from '../components/AppHeader';
import { CAREER_OPTIONS } from '../constants/careers'; // IMPORTAMOS LA CONSTANTE
import { servicesApi } from '../../services/api.js';
import AppHeader from '../../components/AppHeader.jsx';
import './Services.css';

const DEFAULT_SERVICE_IMAGE = 'https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=1000&auto=format&fit=crop';

const MATERIAS_OPTIONS = [
  "Animación", "Arquitectura", "Derecho", "Diseño", "Economía", "Eléctrica",
  "Electrónica", "Estadística", "Física", "Ilustración", "Informática",
  "Inglés", "Matemáticas", "Mecánica", "Periodismo", "Programación", "Publicidad", "Química"
].sort();

export default function Services() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [servicios, setServicios] = useState([]);
  const [search, setSearch] = useState(searchParams.get('q') || '');

  const [tiposDisponibles, setTiposDisponibles] = useState([]);
  const [showAllTipos, setShowAllTipos] = useState(false);
  const [showAllMaterias, setShowAllMaterias] = useState(false);
  const [showAllCarreras, setShowAllCarreras] = useState(false); // NUEVO: Alternar lista de carreras

  const [hoverRating, setHoverRating] = useState(0);

  // AHORA LOS CAMPOS MÚLTIPLES SON ARRAYS INICIALMENTE VACÍOS
  const [filters, setFilters] = useState({
    titulo: [],
    materia: [],
    carrera: [],
    minPrice: '',
    maxPrice: '',
    ratingMin: '',
    sort: 'recent',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const currentUser = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('user')) : null;

  useEffect(() => {
    setSearch(searchParams.get('q') || '');
  }, [searchParams]);

  useEffect(() => {
    servicesApi.list({ limit: 1000 }).then(res => {
      if (res && res.services) {
        const uniqueTitles = [...new Set(res.services.map(s => s.titulo).filter(Boolean))];
        setTiposDisponibles(uniqueTitles);
      }
    }).catch(err => console.error("Error al cargar los títulos:", err));
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        // Concatenamos los arreglos separándolos con comas para enviarlos al backend
        const apiFilters = {
          ...filters,
          titulo: filters.titulo.join(','),
          materia: filters.materia.join(','),
          carrera: filters.carrera.join(','),
        };
        const res = await servicesApi.list({ search, ...apiFilters });
        setServicios(res.services || []);
      } catch (err) {
        setError(err.message || 'Error al cargar servicios');
      }
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [search, filters]);

  // Manejador para variables normales de texto
  const handleFilterChange = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  // Manejador para múltiples casillas de verificación (Agrega o Quita)
  const handleArrayFilterChange = (key, value) => {
    setFilters(current => {
      const arr = current[key] || [];
      if (arr.includes(value)) {
        return { ...current, [key]: arr.filter(item => item !== value) };
      } else {
        return { ...current, [key]: [...arr, value] };
      }
    });
  };

  const handleResetFilters = () => {
    setSearch('');
    if (searchParams.has('q')) navigate('/services');
    setFilters({ titulo: [], materia: [], carrera: [], minPrice: '', maxPrice: '', ratingMin: '', sort: 'recent' });
  };

  const handleEditService = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/edit-service/${id}`);
  };

  const handleDeleteService = async (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm('¿Estás seguro de que deseas eliminar este servicio?')) return;
    try {
      await servicesApi.delete(id);
      setServicios(current => current.filter(srv => srv.id !== id));
      alert('Servicio eliminado exitosamente');
    } catch (err) {
      alert(err.message || 'Error al eliminar el servicio.');
    }
  };

  const formatMoney = (value) => {
    if (value == null) return '—';
    return `$${Number(value).toLocaleString('es-CL')}`;
  };

  const minVal = Number(filters.minPrice) || 0;
  const maxVal = filters.maxPrice !== '' ? Number(filters.maxPrice) : 100000;
  const minPercent = Math.min(100, Math.max(0, (minVal / 100000) * 100));
  const maxPercent = Math.max(0, Math.min(100, (maxVal / 100000) * 100));

  return (
      <div className="services-wrapper">
        <AppHeader showSearch={true} current="services" />

        <div className="services-header">
          <div className="services-header__inner">
            <h2 className="services-header__title">Servicios Freelance</h2>
            <button className="services-header__publish-btn" onClick={() => navigate('/publish-service')}>
              <div className="services-header__publish-icon">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              </div>
              Publicar servicio
            </button>
          </div>
        </div>

        <main className="services-main">
          <div className="services-filters">
            <div className="services-filters__row">
              <span className="services-filters__label">Freelancers de mi carrera</span>
              <div className="services-filters__toggle">
                <div className="services-filters__toggle-dot" />
              </div>
            </div>

            <hr className="services-filters__divider" />

            <div>
              <h4 className="services-filters__section-title">Tipo</h4>
              <div
                  className="services-filters__checkboxes"
                  style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
              >
                {(showAllTipos ? tiposDisponibles : tiposDisponibles.slice(0, 5)).map(tipo => (
                    <label key={tipo} className="services-filters__checkbox-label">
                      <input
                          checked={filters.titulo.includes(tipo)}
                          onChange={() => handleArrayFilterChange('titulo', tipo)}
                          type="checkbox"
                      />
                      {tipo}
                    </label>
                ))}
                {tiposDisponibles.length === 0 && (
                    <p className="text-xs text-gray-500">No hay tipos disponibles.</p>
                )}
              </div>

              {tiposDisponibles.length > 5 && (
                  <button
                      className="services-filters__see-more"
                      onClick={() => setShowAllTipos(!showAllTipos)}
                      style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    {showAllTipos ? 'Ver menos' : 'Ver más'}
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        className="w-4 h-4"
                        style={{ transform: showAllTipos ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }}
                    >
                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
              )}
            </div>

            <hr className="services-filters__divider" />

            <div>
              <h4 className="services-filters__section-title">Materia</h4>
              <div
                  className="services-filters__checkboxes"
                  style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
              >
                {(showAllMaterias ? MATERIAS_OPTIONS : MATERIAS_OPTIONS.slice(0, 5)).map(mat => (
                    <label key={mat} className="services-filters__checkbox-label">
                      <input
                          checked={filters.materia.includes(mat)}
                          onChange={() => handleArrayFilterChange('materia', mat)}
                          type="checkbox"
                      />
                      {mat}
                    </label>
                ))}
              </div>

              {MATERIAS_OPTIONS.length > 5 && (
                  <button
                      className="services-filters__see-more"
                      onClick={() => setShowAllMaterias(!showAllMaterias)}
                      style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    {showAllMaterias ? 'Ver menos' : 'Ver más'}
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        className="w-4 h-4"
                        style={{ transform: showAllMaterias ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }}
                    >
                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
              )}
            </div>

            <hr className="services-filters__divider" />

            <div>
              <h4 className="services-filters__section-title">Precios</h4>
              <div className="services-filters__range-wrapper">
                <div className="services-filters__range-track">
                  <div
                      className="services-filters__range-fill"
                      style={{ left: `${minPercent}%`, right: `${100 - maxPercent}%` }}
                  />
                  <input
                      type="range" min="0" max="100000" step="1000"
                      value={minVal}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (val <= maxVal) handleFilterChange('minPrice', val.toString());
                      }}
                      className="services-filters__range-input"
                  />
                  <input
                      type="range" min="0" max="100000" step="1000"
                      value={maxVal}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (val >= minVal) handleFilterChange('maxPrice', val.toString());
                      }}
                      className="services-filters__range-input"
                  />
                </div>
                <div className="services-filters__range-labels">
                  <span>$0</span>
                  <span>$100.000+</span>
                </div>
                <div className="services-filters__range-inputs">
                  <input
                      type="number" min="0" value={filters.minPrice}
                      onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                      placeholder="Min"
                  />
                  <input
                      type="number" min="0" value={filters.maxPrice}
                      onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                      placeholder="Max"
                  />
                </div>
              </div>
            </div>

            <hr className="services-filters__divider" />

            {/* SECCIÓN CARRERAS REEMPLAZADA POR CHECKBOXES MÚLTIPLES */}
            <div>
              <h4 className="services-filters__section-title">Carreras</h4>
              <div
                  className="services-filters__checkboxes"
                  style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
              >
                {(showAllCarreras ? CAREER_OPTIONS : CAREER_OPTIONS.slice(0, 5)).map(car => (
                    <label key={car} className="services-filters__checkbox-label">
                      <input
                          checked={filters.carrera.includes(car)}
                          onChange={() => handleArrayFilterChange('carrera', car)}
                          type="checkbox"
                      />
                      {car}
                    </label>
                ))}
              </div>

              {CAREER_OPTIONS.length > 5 && (
                  <button
                      className="services-filters__see-more"
                      onClick={() => setShowAllCarreras(!showAllCarreras)}
                      style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    {showAllCarreras ? 'Ver menos' : 'Ver más'}
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        className="w-4 h-4"
                        style={{ transform: showAllCarreras ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }}
                    >
                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
              )}
            </div>

            <hr className="services-filters__divider" />

            <div>
              <h4 className="services-filters__section-title">Rating mínimo</h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                {[1, 2, 3, 4, 5].map((value) => {
                  const currentRatingMin = Number(filters.ratingMin) || 0;
                  const displayRating = hoverRating || currentRatingMin;
                  const filled = displayRating >= value;
                  const half = displayRating >= value - 0.5 && displayRating < value;

                  return (
                      <button
                          key={value}
                          type="button"
                          onMouseMove={(event) => {
                            const rect = event.currentTarget.getBoundingClientRect();
                            const hoveredHalf = (event.clientX - rect.left) < rect.width / 2;
                            setHoverRating(hoveredHalf ? value - 0.5 : value);
                          }}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={(event) => {
                            const rect = event.currentTarget.getBoundingClientRect();
                            const clickedHalf = (event.clientX - rect.left) < rect.width / 2;
                            const finalValue = clickedHalf ? value - 0.5 : value;
                            handleFilterChange('ratingMin', currentRatingMin === finalValue ? '' : finalValue.toString());
                          }}
                          style={{
                            position: 'relative',
                            background: 'none', border: 'none', padding: 0, cursor: 'pointer',
                            width: '28px', height: '28px', fontSize: '28px', lineHeight: '1'
                          }}
                          aria-label={`${value} estrellas`}
                          title={`${value} estrellas o más`}
                      >
                        <span style={{ position: 'absolute', inset: 0, color: '#e5e7eb' }}>★</span>

                        <span
                            style={{
                              position: 'absolute',
                              inset: 0,
                              color: '#f5b301',
                              overflow: 'hidden',
                              clipPath: half ? 'inset(0 50% 0 0)' : filled ? 'inset(0 0 0 0)' : 'inset(0 100% 0 0)',
                              transition: 'clip-path 0.1s'
                            }}
                        >
                        ★
                      </span>
                      </button>
                  );
                })}
              </div>
              <p style={{ fontSize: '12px', color: '#9ca3af', marginTop: '6px', marginBottom: '4px' }}>
                {filters.ratingMin ? `${Number(filters.ratingMin).toFixed(1).replace('.0', '')} estrellas o más` : 'Cualquier calificación'}
              </p>
            </div>

            <button className="services-filters__reset" onClick={handleResetFilters}>
              Limpiar filtros
            </button>
          </div>

          <div className="services-content">
            <div className="services-content__sort">
              <span className="services-content__sort-label">Ordenar por:</span>
              <select
                  value={filters.sort}
                  onChange={(e) => handleFilterChange('sort', e.target.value)}
                  className="services-content__sort-select"
              >
                <option value="recent">Recién publicados</option>
                <option value="rating_desc">Mejor evaluados</option>
                <option value="price_asc">Menor precio</option>
                <option value="price_desc">Mayor precio</option>
              </select>
            </div>

            {loading ? (
                <p>Cargando servicios<span className="loading-dots"><span>.</span><span>.</span><span>.</span></span></p>            ) : error ? (
                <p className="services-content__error">{error}</p>
            ) : servicios.length === 0 ? (
                <p className="services-content__empty">No hay servicios disponibles.</p>
            ) : (
                <div className="services-content__grid">
                  {servicios.map((srv) => {
                    const author = srv.publicacion?.autor || {};
                    const isFeatured = srv.es_destacada && (!srv.destacada_hasta || new Date(srv.destacada_hasta) > new Date());

                    const isAdmin = currentUser?.rol === 'admin';
                    const isOwner = currentUser && (author.id === currentUser.id || srv.publicacion?.autor_id === currentUser.id);
                    const canEdit = isOwner || isAdmin;

                    return (
                        <div key={srv.id} className="service-card">
                          <div className="service-card__image-wrapper">
                            {isFeatured && (
                                <span className="service-card__featured-badge">Destacado</span>
                            )}

                            {canEdit && (
                                <div className="service-card__owner-actions">
                                  <button className="service-card__action-btn service-card__action-btn--edit" onClick={(e) => handleEditService(e, srv.id)} title="Editar">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                    </svg>
                                  </button>
                                  <button className="service-card__action-btn service-card__action-btn--delete" onClick={(e) => handleDeleteService(e, srv.id)} title="Eliminar">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                  </button>
                                </div>
                            )}
                            <img src={srv.url_portada || DEFAULT_SERVICE_IMAGE} alt={srv.titulo} className="service-card__image" />
                          </div>

                          <div className="service-card__body">

                            <div className="service-card__avatar-wrapper">
                              {author.foto_perfil ? (
                                  <img
                                      src={author.foto_perfil}
                                      alt={author.nombre || 'Tutor'}
                                      className="service-card__avatar"
                                      style={{ objectFit: 'cover' }}
                                  />
                              ) : (
                                  <div
                                      className="service-card__avatar"
                                      style={{
                                        backgroundColor: '#355872',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'white',
                                        fontWeight: 'bold',
                                        fontSize: '14px'
                                      }}
                                  >
                                    {author.nombre ? author.nombre.slice(0, 2).toUpperCase() : 'NA'}
                                  </div>
                              )}
                            </div>

                            <div className="service-card__avatar-spacer" />
                            <p className="service-card__author-name">{author.nombre || 'Tutor anónimo'}</p>
                            <p className="service-card__author-career">{author.carrera || 'Freelance'}</p>
                            <div className="service-card__stars">
                              <div className="service-card__stars-icons">
                                {[1,2,3,4,5].map((star) => (
                                    <svg key={star} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                ))}
                              </div>
                              <span className="service-card__rating">({author.rating_avg || 0})</span>
                            </div>

                            <div className="service-card__info">
                              <h5 className="service-card__title">{srv.titulo}</h5>
                              <p className="service-card__description">{srv.descripcion}</p>
                            </div>

                            <div className="service-card__spacer" />

                            <div className="service-card__footer">
                        <span className="service-card__price">
                          {formatMoney(srv.precio_hora)}
                          <span className="service-card__price-unit"> / hora</span>
                        </span>
                              <button className="service-card__details-btn" onClick={() => navigate(`/services/${srv.id}`)}>
                                Ver detalles
                              </button>
                            </div>
                          </div>
                        </div>
                    );
                  })}
                </div>
            )}
          </div>
        </main>
      </div>
  );
}