import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { servicesApi } from '../services/api';
import AppHeader from '../components/AppHeader';

const DEFAULT_SERVICE_IMAGE = 'https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=1000&auto=format&fit=crop';
const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1000&auto=format&fit=crop';

export default function Services() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [servicios, setServicios] = useState([]);
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [filters, setFilters] = useState({
    materia: '',
    minPrice: '',
    maxPrice: '',
    ratingMin: '',
    carrera: '',
    sort: 'recent',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. Obtener al usuario autenticado actual desde el almacenamiento local
  const currentUser = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('user')) : null;

  useEffect(() => {
    setSearch(searchParams.get('q') || '');
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await servicesApi.list({
          search,
          ...filters,
        });
        setServicios(res.services || []);
      } catch (err) {
        setError(err.message || 'Error al cargar servicios');
      }

      setLoading(false);
    }, 500); // 👈 Añadido Debounce de 500ms

    return () => clearTimeout(timer);
  }, [search, filters]);

  const handleFilterChange = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const handleResetFilters = () => {
    setSearch('');
    if (searchParams.has('q')) {
      navigate('/services');
    }
    setFilters({
      materia: '',
      minPrice: '',
      maxPrice: '',
      ratingMin: '',
      carrera: '',
      sort: 'recent',
    });
  };

  // 2. Funciones para manejar Edición y Eliminación
  const handleEditService = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    // Redirige a una ruta donde reciclas PublishService para editar
    navigate(`/edit-service/${id}`);
  };

  const handleDeleteService = async (e, id) => {
    e.preventDefault();
    e.stopPropagation();

    if (!window.confirm('¿Estás seguro de que deseas eliminar este servicio? Esta acción no se puede deshacer.')) return;

    try {
      await servicesApi.delete(id); // Importante: Debe existir este método en api.js
      setServicios(current => current.filter(srv => srv.id !== id));
      alert('Servicio eliminado exitosamente');
    } catch (err) {
      alert(err.message || 'Error al eliminar el servicio. Verifica que el endpoint exista.');
    }
  };

  const formatMoney = (value) => {
    if (value == null) return '—';
    return `$${Number(value).toLocaleString('es-CL')}`;
  };

  return (
      <div className="min-h-screen bg-white font-sans text-gray-800">
        <AppHeader showSearch={true} current="services" />

        <div className="w-full bg-[#f4f4f2] border-b border-gray-200">
          <div className="max-w-[1400px] mx-auto px-8 py-10 flex items-center justify-center gap-6">
            <h2 className="text-[42px] font-bold text-[#355872] tracking-tight">Servicios Freelance</h2>
            <button onClick={() => navigate('/publish-service')} className="flex items-center gap-2 px-5 py-1.5 rounded-full border-2 border-[#8ab6d6] text-[#6b9ab8] hover:bg-white transition-colors text-sm font-bold bg-transparent">
              <div className="w-5 h-5 rounded-full bg-[#8ab6d6] text-white flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              </div>
              Publicar servicio
            </button>
          </div>
        </div>

        <main className="max-w-[1400px] mx-auto px-8 flex items-start gap-12 pt-8 pb-20">
          <div className="w-[20%] pt-14 space-y-8 sticky top-8">
            {/* ... Filtros laterales (Sin cambios) ... */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-700">Freelancers de mi carrera</span>
              <div className="w-11 h-6 bg-[#8ab6d6] rounded-full relative cursor-pointer shadow-inner">
                <div className="w-4 h-4 bg-white rounded-full absolute right-1 top-1 shadow-sm"></div>
              </div>
            </div>
            <hr className="border-gray-100" />
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-700">Solo más de cuatro estrellas</span>
              <div className="w-5 h-5 rounded bg-[#8ab6d6] flex items-center justify-center text-white cursor-pointer shadow-inner">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
              </div>
            </div>
            <hr className="border-gray-100" />
            <div>
              <h4 className="text-sm font-bold text-gray-800 mb-4">Materia</h4>
              <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-sm text-gray-600">
                <label className="flex items-center gap-2 cursor-pointer hover:text-gray-800"><input checked={filters.materia === 'Matemáticas'} onChange={() => handleFilterChange('materia', 'Matemáticas')} type="checkbox" className="w-3.5 h-3.5 rounded border-gray-300 text-[#8ab6d6]" /> Matemáticas</label>
                <label className="flex items-center gap-2 cursor-pointer hover:text-gray-800"><input checked={filters.materia === 'Física'} onChange={() => handleFilterChange('materia', 'Física')} type="checkbox" className="w-3.5 h-3.5 rounded border-gray-300 text-[#8ab6d6]" /> Física</label>
                <label className="flex items-center gap-2 cursor-pointer hover:text-gray-800"><input checked={filters.materia === 'Programación'} onChange={() => handleFilterChange('materia', 'Programación')} type="checkbox" className="w-3.5 h-3.5 rounded border-gray-300 text-[#8ab6d6]" /> Programación</label>
                <label className="flex items-center gap-2 cursor-pointer hover:text-gray-800"><input checked={filters.materia === 'Química'} onChange={() => handleFilterChange('materia', 'Química')} type="checkbox" className="w-3.5 h-3.5 rounded border-gray-300 text-[#8ab6d6]" /> Química</label>
                <label className="flex items-center gap-2 cursor-pointer hover:text-gray-800"><input checked={filters.materia === 'Economía'} onChange={() => handleFilterChange('materia', 'Economía')} type="checkbox" className="w-3.5 h-3.5 rounded border-gray-300 text-[#8ab6d6]" /> Economía</label>
                <label className="flex items-center gap-2 cursor-pointer hover:text-gray-800"><input checked={filters.materia === 'Estadística'} onChange={() => handleFilterChange('materia', 'Estadística')} type="checkbox" className="w-3.5 h-3.5 rounded border-gray-300 text-[#8ab6d6]" /> Estadística</label>
              </div>
              <button className="text-[#8ab6d6] text-xs font-semibold mt-4 flex items-center gap-1 hover:underline">Ver más <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" /></svg></button>
            </div>
            <hr className="border-gray-100" />

            {/* 👈 BLOQUE DE PRECIOS MEJORADO Y DINÁMICO */}
            <div>
              <h4 className="text-sm font-bold text-gray-800 mb-4">Precios</h4>
              <div className="relative pt-2 pb-4">
                {(() => {
                  const minVal = Number(filters.minPrice) || 0;
                  const maxVal = filters.maxPrice !== '' ? Number(filters.maxPrice) : 100000;
                  const minPercent = Math.min(100, Math.max(0, (minVal / 100000) * 100));
                  const maxPercent = Math.max(0, Math.min(100, (maxVal / 100000) * 100));

                  return (
                      <div className="relative h-1 w-full bg-gray-200 rounded-full mb-4 mt-2">
                        {/* Barra de progreso de color entre los dos puntos */}
                        <div
                            className="absolute h-full bg-[#8ab6d6] rounded-full"
                            style={{ left: `${minPercent}%`, right: `${100 - maxPercent}%` }}
                        ></div>
                        {/* Control de rango nativo MIN */}
                        <input
                            type="range"
                            min="0"
                            max="100000"
                            step="1000"
                            value={minVal}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              if (val <= maxVal) handleFilterChange('minPrice', val.toString());
                            }}
                            className="absolute w-full -top-1.5 h-4 appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-[#8ab6d6] [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-[#8ab6d6] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:cursor-pointer"
                        />
                        {/* Control de rango nativo MAX */}
                        <input
                            type="range"
                            min="0"
                            max="100000"
                            step="1000"
                            value={maxVal}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              if (val >= minVal) handleFilterChange('maxPrice', val.toString());
                            }}
                            className="absolute w-full -top-1.5 h-4 appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-[#8ab6d6] [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-[#8ab6d6] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:cursor-pointer"
                        />
                      </div>
                  );
                })()}

                <div className="flex justify-between text-[10px] text-gray-400 font-semibold mt-2">
                  <span>$0</span>
                  <span>$100.000+</span>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-3">
                  <input
                      type="number"
                      min="0"
                      value={filters.minPrice}
                      onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                      placeholder="Min"
                      className="w-full rounded-lg border border-gray-200 px-2 py-1 text-xs outline-none"
                  />
                  <input
                      type="number"
                      min="0"
                      value={filters.maxPrice}
                      onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                      placeholder="Max"
                      className="w-full rounded-lg border border-gray-200 px-2 py-1 text-xs outline-none"
                  />
                </div>
              </div>
            </div>

            <hr className="border-gray-100" />
            <div>
              <h4 className="text-sm font-bold text-gray-800 mb-4">Carrera / rating</h4>
              <input value={filters.carrera} onChange={(e) => handleFilterChange('carrera', e.target.value)} placeholder="Carrera" className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none mb-3" />
              <input value={filters.ratingMin} onChange={(e) => handleFilterChange('ratingMin', e.target.value)} placeholder="Rating mínimo" className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none" />
            </div>
            <button onClick={handleResetFilters} className="text-xs text-[#355872] font-semibold hover:underline">Limpiar filtros</button>
          </div>

          <div className="w-[80%]">
            <div className="flex justify-end items-center mb-6 gap-2">
              <span className="text-xs text-gray-500 font-medium">Ordenar por:</span>
              <select value={filters.sort} onChange={(e) => handleFilterChange('sort', e.target.value)} className="text-xs border border-gray-300 rounded-md px-2 py-1.5 text-gray-700 outline-none bg-white font-medium cursor-pointer">
                <option value="recent">Recién publicados</option>
                <option value="rating_desc">Mejor evaluados</option>
                <option value="price_asc">Menor precio</option>
                <option value="price_desc">Mayor precio</option>
              </select>
            </div>

            {loading ? (
                <p className="p-6">Cargando servicios...</p>
            ) : error ? (
                <p className="p-6 text-red-600">{error}</p>
            ) : servicios.length === 0 ? (
                <p className="p-6 text-gray-600">No hay servicios disponibles.</p>
            ) : (
                <div className="grid grid-cols-4 gap-6">
                  {servicios.map((srv) => {
                    const author = srv.publicacion?.autor || {};
                    const isFeatured = srv.es_destacada && (!srv.destacada_hasta || new Date(srv.destacada_hasta) > new Date());

                    // 3. Verificación de si el usuario actual es dueño
                    const isOwner = currentUser && (author.id === currentUser.id || srv.publicacion?.autor_id === currentUser.id);

                    return (
                        <div key={srv.id} className="bg-white border border-gray-100 rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col hover:shadow-[0_8px_20px_rgba(0,0,0,0.08)] transition-shadow">
                          <div className="h-28 w-full bg-gray-100 relative">
                            {isFeatured && (
                                <span className="absolute top-3 left-3 z-10 rounded-full bg-[#355872] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white">Destacado</span>
                            )}

                            {/* 4. Menú de opciones rápidas superpuestas */}
                            {isOwner && (
                                <div className="absolute top-2 right-2 flex gap-1.5 z-20">
                                  <button onClick={(e) => handleEditService(e, srv.id)} className="p-1.5 bg-white/90 rounded-md text-[#355872] hover:bg-[#8ab6d6] hover:text-white transition-colors shadow-sm" title="Editar">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                  </button>
                                  <button onClick={(e) => handleDeleteService(e, srv.id)} className="p-1.5 bg-white/90 rounded-md text-red-500 hover:bg-red-500 hover:text-white transition-colors shadow-sm" title="Eliminar">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                  </button>
                                </div>
                            )}

                            <img src={DEFAULT_SERVICE_IMAGE} alt={srv.titulo} className="w-full h-full object-cover" />
                          </div>
                          <div className="px-4 pb-4 flex-1 flex flex-col relative">
                            <div className="absolute -top-6 left-4 w-12 h-12 rounded-full border-[3px] border-white overflow-hidden bg-white shadow-sm">
                              <img src={DEFAULT_AVATAR} alt={author.nombre || 'Tutor'} className="w-full h-full object-cover" />
                            </div>
                            <div className="h-8"></div>
                            <div>
                              <h4 className="text-[13px] font-bold text-[#355872] leading-tight">{author.nombre || 'Tutor anónimo'}</h4>
                              <p className="text-[9px] font-medium text-[#8ab6d6] mb-1">{author.carrera || 'Freelance'}</p>
                              <div className="flex items-center gap-1">
                                <div className="flex text-yellow-400">
                                  {[1,2,3,4,5].map((star) => (
                                      <svg key={star} xmlns="http://www.w3.org/2000/svg" className="h-2.5 w-2.5" viewBox="0 0 20 20" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                                  ))}
                                </div>
                                <span className="text-[9px] font-bold text-gray-500">({author.rating_avg || 0})</span>
                              </div>
                            </div>
                            <div className="mt-3 mb-4">
                              <h5 className="font-bold text-[13px] text-[#355872] leading-tight mb-1">{srv.titulo}</h5>
                              <p className="text-[11px] text-gray-500 leading-snug line-clamp-2">{srv.descripcion}</p>
                            </div>
                            <div className="flex-1"></div>
                            <div className="flex justify-between items-end mt-2 pt-3 border-t border-gray-50">
                              <span className="font-black text-[13px] text-[#355872]">{formatMoney(srv.precio_hora)} <span className="font-medium text-[10px] text-gray-400">/ hora</span></span>
                              <button onClick={() => navigate(`/services/${srv.id}`)} className="text-[10px] font-bold border-2 border-gray-200 rounded px-2.5 py-1 text-gray-500 hover:border-[#8ab6d6] hover:text-[#8ab6d6] transition-colors">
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