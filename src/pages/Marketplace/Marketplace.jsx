import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AppHeader from '../../components/AppHeader.jsx';
import { productsApi } from '../../services/api.js';
import './Marketplace.css';

const DEFAULT_PRODUCT_IMAGE = 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?q=80&w=1000&auto=format&fit=crop';

export default function Marketplace() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [productos, setProductos] = useState([]);
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [filters, setFilters] = useState({
    categoria: '',
    estado_articulo: '',
    minPrice: '',
    maxPrice: '',
    sort: 'recent',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const currentUser = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('user')) : null;

  useEffect(() => {
    setSearch(searchParams.get('q') || '');
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await productsApi.list({ search, ...filters });
        setProductos(res.products || []);
      } catch (err) {
        setError(err.message || 'Error al cargar productos');
      }
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [search, filters]);

  const handleFilterChange = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const handleResetFilters = () => {
    setSearch('');
    if (searchParams.has('q')) navigate('/marketplace');
    setFilters({ categoria: '', estado_articulo: '', minPrice: '', maxPrice: '', sort: 'recent' });
  };

  const handleEditProduct = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/edit-product/${id}`);
  };

  const handleDeleteProduct = async (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm('¿Estás seguro de que deseas eliminar este producto?')) return;
    try {
      await productsApi.delete(id);
      setProductos((prev) => prev.filter(prod => prod.id !== id));
      alert('Producto eliminado exitosamente');
    } catch (err) {
      alert(err.message || 'Error al eliminar el producto.');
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
      <div className="marketplace-wrapper">
        <AppHeader showSearch={true} current="marketplace" />

        {/* HEADER */}
        <div className="marketplace-header">
          <div className="marketplace-header__inner">
            <h2 className="marketplace-header__title">Marketplace</h2>
            <button className="marketplace-header__publish-btn" onClick={() => navigate('/publish-product')}>
              <div className="marketplace-header__publish-icon">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              </div>
              Vender producto
            </button>
          </div>
        </div>

        <main className="marketplace-main">

          {/* SIDEBAR FILTROS */}
          <div className="marketplace-filters">

            <div>
              <h4 className="marketplace-filters__section-title">Estado</h4>
              <div className="marketplace-filters__radios">
                {[
                  { value: 'nuevo', label: 'Nuevo' },
                  { value: 'usado', label: 'Usado' },
                  { value: 'poco uso', label: 'Poco uso' },
                ].map(({ value, label }) => (
                    <label key={value} className="marketplace-filters__radio-label">
                      <input
                          checked={filters.estado_articulo === value}
                          onChange={() => handleFilterChange('estado_articulo', value)}
                          type="radio"
                          name="estado"
                      />
                      {label}
                    </label>
                ))}
              </div>
            </div>

            <hr className="marketplace-filters__divider" />

            <div>
              <h4 className="marketplace-filters__section-title">Precios</h4>
              <div className="marketplace-filters__range-wrapper">
                <div className="marketplace-filters__range-track">
                  <div
                      className="marketplace-filters__range-fill"
                      style={{ left: `${minPercent}%`, right: `${100 - maxPercent}%` }}
                  />
                  <input
                      type="range" min="0" max="100000" step="1000"
                      value={minVal}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (val <= maxVal) handleFilterChange('minPrice', val.toString());
                      }}
                      className="marketplace-filters__range-input"
                  />
                  <input
                      type="range" min="0" max="100000" step="1000"
                      value={maxVal}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (val >= minVal) handleFilterChange('maxPrice', val.toString());
                      }}
                      className="marketplace-filters__range-input"
                  />
                </div>
                <div className="marketplace-filters__range-labels">
                  <span>$0</span>
                  <span>$100.000+</span>
                </div>
                <div className="marketplace-filters__range-inputs">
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

            <hr className="marketplace-filters__divider" />

            <div>
              <h4 className="marketplace-filters__section-title">Categorías</h4>
              <div className="marketplace-filters__radios">
                {[
                  'Libros', 'Apuntes', 'Calculadoras',
                  'Electrónica', 'Material de laboratorio',
                  'Instrumentos musicales', 'Ropa y accesorios',
                ].map(cat => (
                    <label key={cat} className="marketplace-filters__radio-label">
                      <input
                          checked={filters.categoria === cat}
                          onChange={() => handleFilterChange('categoria', cat)}
                          type="radio"
                          name="categoria"
                      />
                      {cat}
                    </label>
                ))}
              </div>
            </div>

            <button className="marketplace-filters__reset" onClick={handleResetFilters}>
              Limpiar filtros
            </button>
          </div>

          {/* CONTENIDO */}
          <div className="marketplace-content">
            <div className="marketplace-content__sort">
              <span className="marketplace-content__sort-label">Ordenar por:</span>
              <select
                  value={filters.sort}
                  onChange={(e) => handleFilterChange('sort', e.target.value)}
                  className="marketplace-content__sort-select"
              >
                <option value="recent">Recién publicados</option>
                <option value="price_asc">Menor precio</option>
                <option value="price_desc">Mayor precio</option>
              </select>
            </div>

            {loading ? (
                <p>Cargando productos<span className="loading-dots"><span>.</span><span>.</span><span>.</span></span></p>
            ) : error ? (
                <p className="marketplace-content__error">{error}</p>
            ) : productos.length === 0 ? (
                <p className="marketplace-content__empty">No hay productos disponibles.</p>
            ) : (
                <div className="marketplace-content__grid">
                  {productos.map((prod) => {
                    const author = prod.publicacion?.autor || {};
                    const image = prod.imagen || DEFAULT_PRODUCT_IMAGE;
                    const isFeatured = prod.es_destacada && (!prod.destacada_hasta || new Date(prod.destacada_hasta) > new Date());
                    const isOwner = currentUser && (author.id === currentUser.id || prod.publicacion?.autor_id === currentUser.id);

                    return (
                        <Link key={prod.id} to={`/products/${prod.id}`} className="product-card">
                          <div className="product-card__image-wrapper">
                            {isFeatured && (
                                <span className="product-card__featured-badge">Destacado</span>
                            )}
                            {isOwner && (
                                <div
                                    className="product-card__owner-actions"
                                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                                >
                                  <button className="product-card__action-btn product-card__action-btn--edit" onClick={(e) => handleEditProduct(e, prod.id)} title="Editar">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                    </svg>
                                  </button>
                                  <button className="product-card__action-btn product-card__action-btn--delete" onClick={(e) => handleDeleteProduct(e, prod.id)} title="Eliminar">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                  </button>
                                </div>
                            )}
                            <img src={image} alt={prod.titulo} className="product-card__image" />
                          </div>

                          <div className="product-card__body">
                            <span className="product-card__condition">{prod.estado_articulo || 'Poco uso'}</span>
                            <h3 className="product-card__title">{prod.titulo}</h3>
                            <p className="product-card__description">{prod.descripcion}</p>
                            <div className="product-card__footer">
                              <div>
                                <p className="product-card__price">{formatMoney(prod.precio)}</p>
                                <p className="product-card__category">{prod.categoria || 'Marketplace'}</p>
                              </div>
                              <div className="product-card__seller">
                                <p className="product-card__seller-name">{author.nombre || 'Vendedor'}</p>
                                <p className="product-card__seller-rating">Rating {author.rating_avg ?? 'N/A'}</p>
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