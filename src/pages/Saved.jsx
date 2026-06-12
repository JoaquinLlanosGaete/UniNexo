import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { savedApi } from '../services/api';
import AppHeader from '../components/AppHeader';

export default function Saved() {
  const navigate = useNavigate();
  const [savedItems, setSavedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    let mounted = true;

    savedApi.list(token)
      .then((res) => {
        if (!mounted) return;
        setSavedItems(res.saved || []);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err.message || 'Error al cargar guardados');
      })
      .finally(() => {
        if (!mounted) return;
        setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [navigate, token]);

  const handleRemove = async (publicacionId) => {
    try {
      await savedApi.remove(publicacionId, token);
      setSavedItems((current) => current.filter((item) => item.publicacion_id !== publicacionId));
    } catch (err) {
      alert(err.message || 'Error al eliminar guardado');
    }
  };

  const routeToItem = (publicacion) => {
    if (publicacion.servicio) return `/services/${publicacion.id}`;
    if (publicacion.producto) return `/products/${publicacion.id}`;
    return '/marketplace';
  };

  const getPublicationImage = (publication) => {
    const image = publication?.imagenes?.find((item) => item.es_principal)?.url_imagen
      || publication?.imagenes?.[0]?.url_imagen
      || publication?.servicio?.url_portada
      || publication?.producto?.imagen
      || 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?q=80&w=1000&auto=format&fit=crop';
    return image;
  };

  const getPublicationPrice = (publication) => {
    if (publication?.servicio?.precio_hora != null) {
      return `$${Number(publication.servicio.precio_hora).toLocaleString('es-CL')} / hora`;
    }

    if (publication?.producto?.precio != null) {
      return `$${Number(publication.producto.precio).toLocaleString('es-CL')}`;
    }

    return 'Precio no disponible';
  };

  const getPublicationRating = (publication) => {
    const rating = publication?.autor?.rating_avg;
    if (rating == null) return 'Sin reseñas';
    return `${Number(rating).toFixed(1)} ★`;
  };

  return (
    <div className="min-h-screen bg-white font-sans text-gray-800">
      <AppHeader showSearch={true} current="saved" />
      <div className="max-w-[1200px] mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-[#355872]">Guardados</h1>
            <p className="text-gray-500 mt-2">Aquí están tus publicaciones guardadas para revisarlas más tarde.</p>
          </div>
        </div>

        {loading ? (
          <p className="text-gray-600">Cargando guardados...</p>
        ) : error ? (
          <p className="text-red-600">{error}</p>
        ) : savedItems.length === 0 ? (
          <p className="text-gray-600">No tienes publicaciones guardadas aún.</p>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {savedItems.map((item) => {
              const publication = item.publicacion;
              const service = publication?.servicio;
              const product = publication?.producto;
              const author = publication?.autor || {};
              const title = service?.titulo || product?.titulo || 'Publicación guardada';
              const description = service?.descripcion || product?.descripcion || '';
              const subtitle = service ? 'Servicio' : 'Producto';
              const location = routeToItem(publication);
              const imageUrl = getPublicationImage(publication);
              const priceLabel = getPublicationPrice(publication);
              const ratingLabel = getPublicationRating(publication);

              return (
                <div
                  key={`${publication?.id}-${item.usuario_id}`}
                  className="group bg-white border border-gray-100 rounded-3xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => navigate(location)}
                    className="w-full text-left"
                  >
                    <div className="relative h-48 bg-[#f5f7fa] overflow-hidden">
                      <img
                        src={imageUrl}
                        alt={title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-black/5 to-transparent" />
                      <div className="absolute left-4 bottom-4 right-4">
                        <span className="inline-flex items-center rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#355872]">
                          {subtitle}
                        </span>
                        <h2 className="mt-2 text-lg font-bold text-white drop-shadow-md line-clamp-2">{title}</h2>
                        <p className="mt-1 text-xs text-white/90 drop-shadow-md">
                          {author.nombre ? `Publicado por ${author.nombre}` : 'Autor desconocido'}
                        </p>
                      </div>
                    </div>
                  </button>

                  <div className="p-4 flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-[#8ab6d6] font-semibold">{subtitle}</p>
                        <p className="text-sm font-semibold text-[#355872] mt-1">{priceLabel}</p>
                      </div>
                      <div className="rounded-2xl bg-[#f4f8fb] px-3 py-2 text-xs font-semibold text-[#355872]">
                        {ratingLabel}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed line-clamp-2">{description}</p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                      {service?.materia && <span className="rounded-full bg-gray-100 px-3 py-1">Materia: {service.materia}</span>}
                      {product?.categoria && <span className="rounded-full bg-gray-100 px-3 py-1">Categoría: {product.categoria}</span>}
                      {product?.estado_articulo && <span className="rounded-full bg-gray-100 px-3 py-1">Condición: {product.estado_articulo}</span>}
                    </div>
                    <div className="flex items-center justify-between gap-3 pt-1">
                      <button onClick={() => handleRemove(publication?.id)} className="text-sm text-[#c94d5c] hover:text-[#a5364b] font-semibold">
                        Eliminar
                      </button>
                      <button onClick={() => navigate(location)} className="px-4 py-2 rounded-xl bg-[#355872] text-white hover:bg-[#2d4f6b] transition-colors text-sm">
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
    </div>
  );
}
