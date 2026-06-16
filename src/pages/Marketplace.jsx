import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AppHeader from '../components/AppHeader';
import { productsApi } from '../services/api';

const DEFAULT_PRODUCT_IMAGE = 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?q=80&w=1000&auto=format&fit=crop';

export default function Marketplace() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [productos, setProductos] = useState([]);
  const [search, setSearch] = useState(searchParams.get('q') || '');

  // Eliminamos 'materia' del estado de filtros
  const [filters, setFilters] = useState({
    categoria: '',
    estado_articulo: '',
    minPrice: '',
    maxPrice: '',
    sort: 'recent',
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. Obtener al usuario autenticado actual
  const currentUser = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('user')) : null;

  useEffect(() => {
    setSearch(searchParams.get('q') || '');
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await productsApi.list({
          search,
          ...filters,
        });
        setProductos(res.products || []);
      } catch (err) {
        setError(err.message || 'Error al cargar productos');
      }

      setLoading(false);
    }, 500); // Debounce de 500ms para no saturar la API al mover la barra

    return () => clearTimeout(timer);
  }, [search, filters]);

  const handleFilterChange = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const handleResetFilters = () => {
    setSearch('');
    if (searchParams.has('q')) {
      navigate('/marketplace');
    }
    // Eliminamos 'materia' del reseteo de filtros
    setFilters({
      categoria: '',
      estado_articulo: '',
      minPrice: '',
      maxPrice: '',
      sort: 'recent',
    });
  };

  // 2. Funciones para manejar Edición y Eliminación
  const handleEditProduct = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/edit-product/${id}`);
  };

  const handleDeleteProduct = async (e, id) => {
    e.preventDefault(); // Evita que se abra el producto al hacer clic en el botón (por el Link contenedor)
    e.stopPropagation();

    if (!window.confirm('¿Estás seguro de que deseas eliminar este producto? Esta acción no se puede deshacer.')) return;

    try {
      await productsApi.delete(id);
      setProductos((prev) => prev.filter(prod => prod.id !== id));
      alert('Producto eliminado exitosamente');
    } catch (err) {
      alert(err.message || 'Error al eliminar el producto. Verifica que el endpoint exista.');
    }
  };

  const formatMoney = (value) => {
    if (value == null) return '—';
    return `$${Number(value).toLocaleString('es-CL')}`;
  };

  return (
      <div className="min-h-screen bg-white font-sans text-gray-800">
        <AppHeader showSearch={true} current="marketplace" />

        <div className="w-full bg-[#f4f4f2] border-b border-gray-200">
          <div className="max-w-[1400px] mx-auto px-8 py-10 flex items-center justify-center gap-6">
            <h2 className="text-[42px] font-bold text-[#355872] tracking-tight">Marketplace</h2>
            <button onClick={() => navigate('/publish-product')} className="flex items-center gap-2 px-5 py-1.5 rounded-full border-2 border-[#8ab6d6] text-[#6b9ab8] hover:bg-white transition-colors text-sm font-bold bg-transparent">
              <div className="w-5 h-5 rounded-full bg-[#8ab6d6] text-white flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              </div>
              Vender producto
            </button>
          </div>
        </div>

        <main className="max-w-[1400px] mx-auto px-8 flex items-start gap-12 pt-8 pb-20">
          <div className="w-[20%] pt-14 space-y-8 sticky top-8">
            <div>
              <h4 className="text-sm font-bold text-gray-800 mb-4">Estado</h4>
              <div className="flex flex-col gap-3 text-sm text-gray-600">
                <label className="flex items-center gap-2 cursor-pointer hover:text-gray-800"><input checked={filters.estado_articulo === 'nuevo'} onChange={() => handleFilterChange('estado_articulo', 'nuevo')} type="radio" name="estado" className="w-3.5 h-3.5 border-gray-300 text-[#8ab6d6] focus:ring-[#8ab6d6]" /> Nuevo</label>
                <label className="flex items-center gap-2 cursor-pointer hover:text-gray-800"><input checked={filters.estado_articulo === 'usado'} onChange={() => handleFilterChange('estado_articulo', 'usado')} type="radio" name="estado" className="w-3.5 h-3.5 border-gray-300 text-[#8ab6d6] focus:ring-[#8ab6d6]" /> Usado</label>
                <label className="flex items-center gap-2 cursor-pointer hover:text-gray-800"><input checked={filters.estado_articulo === 'poco uso'} onChange={() => handleFilterChange('estado_articulo', 'poco uso')} type="radio" name="estado" className="w-3.5 h-3.5 border-gray-300 text-[#8ab6d6] focus:ring-[#8ab6d6]" /> Poco uso</label>
              </div>
            </div>
            <hr className="border-gray-100" />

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
                        <div
                            className="absolute h-full bg-[#8ab6d6] rounded-full"
                            style={{ left: `${minPercent}%`, right: `${100 - maxPercent}%` }}
                        ></div>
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

            {/* SE ELIMINÓ LA SECCIÓN "Materia" Y SU <hr> */}
            <hr className="border-gray-100" />

            <div>
              <h4 className="text-sm font-bold text-gray-800 mb-4">Categorías</h4>
              <div className="flex flex-col gap-3 text-sm text-gray-600">
                <label className="flex items-center gap-2 cursor-pointer hover:text-gray-800"><input checked={filters.categoria === 'Libros'} onChange={() => handleFilterChange('categoria', 'Libros')} type="radio" name="categoria" className="w-3.5 h-3.5 border-gray-300 text-[#8ab6d6] focus:ring-[#8ab6d6]" /> Libros</label>
                <label className="flex items-center gap-2 cursor-pointer hover:text-gray-800"><input checked={filters.categoria === 'Apuntes'} onChange={() => handleFilterChange('categoria', 'Apuntes')} type="radio" name="categoria" className="w-3.5 h-3.5 border-gray-300 text-[#8ab6d6] focus:ring-[#8ab6d6]" /> Apuntes</label>
                <label className="flex items-center gap-2 cursor-pointer hover:text-gray-800"><input checked={filters.categoria === 'Calculadoras'} onChange={() => handleFilterChange('categoria', 'Calculadoras')} type="radio" name="categoria" className="w-3.5 h-3.5 border-gray-300 text-[#8ab6d6] focus:ring-[#8ab6d6]" /> Calculadoras</label>
                <label className="flex items-center gap-2 cursor-pointer hover:text-gray-800"><input checked={filters.categoria === 'Electrónica'} onChange={() => handleFilterChange('categoria', 'Electrónica')} type="radio" name="categoria" className="w-3.5 h-3.5 border-gray-300 text-[#8ab6d6] focus:ring-[#8ab6d6]" /> Electrónica</label>
                <label className="flex items-center gap-2 cursor-pointer hover:text-gray-800"><input checked={filters.categoria === 'Material de laboratorio'} onChange={() => handleFilterChange('categoria', 'Material de laboratorio')} type="radio" name="categoria" className="w-3.5 h-3.5 border-gray-300 text-[#8ab6d6] focus:ring-[#8ab6d6]" /> Material de laboratorio</label>
                <label className="flex items-center gap-2 cursor-pointer hover:text-gray-800"><input checked={filters.categoria === 'Instrumentos musicales'} onChange={() => handleFilterChange('categoria', 'Instrumentos musicales')} type="radio" name="categoria" className="w-3.5 h-3.5 border-gray-300 text-[#8ab6d6] focus:ring-[#8ab6d6]" /> Instrumentos musicales</label>
                <label className="flex items-center gap-2 cursor-pointer hover:text-gray-800"><input checked={filters.categoria === 'Ropa y accesorios'} onChange={() => handleFilterChange('categoria', 'Ropa y accesorios')} type="radio" name="categoria" className="w-3.5 h-3.5 border-gray-300 text-[#8ab6d6] focus:ring-[#8ab6d6]" /> Ropa y accesorios</label>
              </div>
            </div>
            <button onClick={handleResetFilters} className="text-xs text-[#355872] font-semibold hover:underline">Limpiar filtros</button>
          </div>

          <div className="w-[80%]">
            <div className="flex justify-end items-center mb-6 gap-2">
              <span className="text-xs text-gray-500 font-medium">Ordenar por:</span>
              <select value={filters.sort} onChange={(e) => handleFilterChange('sort', e.target.value)} className="text-xs border border-gray-300 rounded-md px-2 py-1.5 text-gray-700 outline-none bg-white font-medium cursor-pointer focus:border-[#8ab6d6]">
                <option value="recent">Recién publicados</option>
                <option value="price_asc">Menor precio</option>
                <option value="price_desc">Mayor precio</option>
              </select>
            </div>

            {loading ? (
                <p className="p-6">Cargando productos...</p>
            ) : error ? (
                <p className="p-6 text-red-600">{error}</p>
            ) : productos.length === 0 ? (
                <p className="p-6 text-gray-600">No hay productos disponibles.</p>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                  {productos.map((prod) => {
                    const author = prod.publicacion?.autor || {};
                    const image = prod.imagen || DEFAULT_PRODUCT_IMAGE;
                    const isFeatured = prod.es_destacada && (!prod.destacada_hasta || new Date(prod.destacada_hasta) > new Date());

                    // 3. Verificación de si el usuario actual es dueño
                    const isOwner = currentUser && (author.id === currentUser.id || prod.publicacion?.autor_id === currentUser.id);

                    return (
                        <Link key={prod.id} to={`/products/${prod.id}`} className="bg-white border border-gray-100 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.08)] transition-shadow overflow-hidden flex flex-col min-h-[420px] h-full relative">

                          <div className="h-[220px] w-full bg-gray-50 relative overflow-hidden">
                            {isFeatured && (
                                <span className="absolute top-3 left-3 z-10 rounded-full bg-[#355872] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white">Destacado</span>
                            )}

                            {/* 4. Menú de opciones rápidas superpuestas */}
                            {isOwner && (
                                <div
                                    className="absolute top-2 right-2 flex gap-1.5 z-20"
                                    // Evita que el contenedor atrape el click y se abra la página de detalles por culpa del tag Link
                                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                                >
                                  <button onClick={(e) => handleEditProduct(e, prod.id)} className="p-1.5 bg-white/90 rounded-md text-[#355872] hover:bg-[#8ab6d6] hover:text-white transition-colors shadow-sm" title="Editar">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                  </button>
                                  <button onClick={(e) => handleDeleteProduct(e, prod.id)} className="p-1.5 bg-white/90 rounded-md text-red-500 hover:bg-red-500 hover:text-white transition-colors shadow-sm" title="Eliminar">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                  </button>
                                </div>
                            )}

                            <img src={image} alt={prod.titulo} className="w-full h-full object-cover" />
                          </div>

                          <div className="p-4 flex-1 flex flex-col gap-3">
                            <span className="text-[10px] uppercase tracking-[0.16em] font-semibold text-[#8ab6d6] mb-2">{prod.estado_articulo || 'Poco uso'}</span>
                            <h3 className="font-bold text-[#355872] text-[15px] leading-snug line-clamp-2 min-h-[42px]">{prod.titulo}</h3>
                            <p className="text-[11px] text-gray-500 leading-snug line-clamp-3 min-h-[48px]">{prod.descripcion}</p>
                            <div className="mt-auto flex items-end justify-between gap-3 pt-1">
                              <div className="min-w-0">
                                <p className="text-[#355872] font-bold text-sm">{formatMoney(prod.precio)}</p>
                                <p className="text-[10px] text-gray-400 truncate">{prod.categoria || 'Marketplace'}</p>
                              </div>
                              <div className="text-right min-w-0">
                                <p className="text-[10px] text-gray-500 truncate">{author.nombre || 'Vendedor'}</p>
                                <p className="text-[10px] text-gray-400 truncate">Rating {author.rating_avg ?? 'N/A'}</p>
                              </div>
                            </div>
                          </div>
                        </Link>
                    );
                  })}
                </div>
            )}
          </div>
        </main>
      </div>
  );
}