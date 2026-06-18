import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productsApi, uploadApi } from '../services/api';

const CATEGORY_OPTIONS = [
  'Libros',
  'Apuntes',
  'Calculadoras',
  'Electrónica',
  'Material de laboratorio',
  'Instrumentos musicales',
  'Ropa y accesorios',
];

const CONDITION_OPTIONS = [
  { value: 'nuevo', label: 'Nuevo' },
  { value: 'usado', label: 'Usado' },
  { value: 'poco uso', label: 'Poco uso' },
];

export default function PublishProduct() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categoria, setCategoria] = useState('');
  const [precio, setPrecio] = useState('');
  const [estadoArticulo, setEstadoArticulo] = useState('');
  const [imagenes, setImagenes] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEditing);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  useEffect(() => {
    if (isEditing) {
      const fetchProduct = async () => {
        try {
          const data = await productsApi.get(id);
          const product = data.product || data;

          setTitulo(product.titulo || '');
          setDescripcion(product.descripcion || '');
          setCategoria(product.categoria || '');
          setPrecio(product.precio || '');
          setEstadoArticulo(product.estado_articulo || '');

          // CORRECCIÓN CLAVE: Buscar las imágenes en product.publicacion.imagenes
          let loadedImages = [];
          if (product.publicacion?.imagenes && product.publicacion.imagenes.length > 0) {
            const sortedImgs = [...product.publicacion.imagenes].sort((a, b) => {
              if (a.es_principal && !b.es_principal) return -1;
              if (!a.es_principal && b.es_principal) return 1;
              return a.id - b.id;
            });
            loadedImages = sortedImgs.map(img => img.url_imagen || img);
          } else if (product.imagen) {
            loadedImages = [product.imagen];
          }

          setImagenes(loadedImages);
        } catch (err) {
          setError('Error al cargar la información del producto.');
        } finally {
          setInitialLoading(false);
        }
      };
      fetchProduct();
    }
  }, [id, isEditing]);

  const handleFileUpload = async (event) => {
    const files = Array.from(event.target.files);
    if (!files.length) return;

    if (imagenes.length + files.length > 5) {
      alert('Puedes adjuntar un máximo de 5 imágenes.');
      return;
    }

    try {
      setUploading(true);
      const token = localStorage.getItem('token');

      const uploadPromises = files.map(async (file) => {
        if (file.size > 5 * 1024 * 1024) throw new Error(`El archivo ${file.name} supera los 5MB.`);
        const res = await uploadApi.uploadImage(file, token);
        return res.url;
      });

      const newUrls = await Promise.all(uploadPromises);
      setImagenes((prev) => [...prev, ...newUrls]);
    } catch (err) {
      alert(err.message || 'Error al subir imágenes');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const handleRemoveImage = (indexToRemove) => {
    setImagenes(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const moveImage = (index, step) => {
    const newIndex = index + step;
    if (newIndex < 0 || newIndex >= imagenes.length) return;

    const newImages = [...imagenes];
    const temp = newImages[index];
    newImages[index] = newImages[newIndex];
    newImages[newIndex] = temp;

    setImagenes(newImages);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!token) {
      navigate('/login');
      return;
    }

    if (!titulo || !descripcion || !categoria || !precio || !estadoArticulo) {
      setError('Completa todos los campos obligatorios.');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        titulo,
        descripcion,
        categoria,
        precio: Number(precio),
        estado_articulo: estadoArticulo,
        imagenes: imagenes,
      };

      if (isEditing) {
        await productsApi.update(id, payload, token);
        navigate('/marketplace');
      } else {
        await productsApi.create(payload, token);
        navigate('/marketplace');
      }
    } catch (apiError) {
      setError(apiError.message || `No fue posible ${isEditing ? 'editar' : 'publicar'} el producto.`);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return <div className="min-h-screen bg-[#f7fbff] flex items-center justify-center text-gray-700">Cargando datos del producto...</div>;
  }

  return (
      <div className="min-h-screen bg-[#f7fbff] text-gray-800 py-10">
        <div className="max-w-3xl mx-auto bg-white rounded-[32px] shadow-2xl p-10">
          <h1 className="text-3xl font-bold text-[#355872] mb-4">
            {isEditing ? 'Editar producto' : 'Publicar un producto'}
          </h1>
          <p className="text-gray-500 mb-8">
            {isEditing ? 'Modifica los detalles del producto que estás vendiendo.' : 'Comparte lo que ya no necesitas con otros estudiantes.'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Título del producto</label>
              <input
                  value={titulo}
                  onChange={(event) => setTitulo(event.target.value)}
                  className="w-full border border-gray-300 rounded-3xl px-4 py-3 outline-none focus:border-[#7AAACE]"
                  placeholder="Ej: Calculadora científica Casio"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Descripción</label>
              <textarea
                  value={descripcion}
                  onChange={(event) => setDescripcion(event.target.value)}
                  className="w-full border border-gray-300 rounded-3xl px-4 py-3 outline-none focus:border-[#7AAACE] min-h-[140px]"
                  placeholder="Describe el estado y características del producto."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Categoría</label>
                <select
                    value={categoria}
                    onChange={(event) => setCategoria(event.target.value)}
                    className="w-full border border-gray-300 rounded-3xl px-4 py-3 outline-none focus:border-[#7AAACE]"
                >
                  <option value="">Selecciona una categoría</option>
                  {CATEGORY_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Condición</label>
                <select
                    value={estadoArticulo}
                    onChange={(event) => setEstadoArticulo(event.target.value)}
                    className="w-full border border-gray-300 rounded-3xl px-4 py-3 outline-none focus:border-[#7AAACE]"
                >
                  <option value="">Selecciona una opción</option>
                  {CONDITION_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 md:col-span-1">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Precio</label>
                <input
                    type="number"
                    value={precio}
                    onChange={(event) => setPrecio(event.target.value)}
                    className="w-full border border-gray-300 rounded-3xl px-4 py-3 outline-none focus:border-[#7AAACE]"
                    placeholder="Ej: 18000"
                />
              </div>
              <div className="col-span-2 md:col-span-1">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Imágenes (Opcional - Máx 5)</label>
                <input
                    type="file"
                    multiple
                    accept="image/jpeg, image/png, image/webp"
                    onChange={handleFileUpload}
                    disabled={uploading || loading || imagenes.length >= 5}
                    className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-[#eaf3f8] file:text-[#355872] hover:file:bg-[#d9e8f0]"
                />
              </div>

              <div className="col-span-2">
                {uploading && <p className="text-sm text-gray-500 mt-2">Subiendo imágenes...</p>}
                {imagenes.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-4">
                      {imagenes.map((url, idx) => (
                          <div key={idx} className="relative w-24 h-24 rounded-xl overflow-hidden border-2 border-gray-200 group hover:border-[#8ab6d6] transition-colors">
                            <img src={url} alt={`Preview ${idx}`} className="w-full h-full object-cover" />

                            {/* BOTONES DE ORDENAMIENTO (APARECEN AL PASAR EL RATÓN) */}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                              {idx > 0 && (
                                  <button type="button" onClick={() => moveImage(idx, -1)} className="text-white hover:text-[#8ab6d6] p-1 bg-black/60 rounded-full" title="Mover izquierda">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
                                  </button>
                              )}
                              {idx < imagenes.length - 1 && (
                                  <button type="button" onClick={() => moveImage(idx, 1)} className="text-white hover:text-[#8ab6d6] p-1 bg-black/60 rounded-full" title="Mover derecha">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                                  </button>
                              )}
                            </div>

                            <button
                                type="button"
                                onClick={() => handleRemoveImage(idx)}
                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                                title="Eliminar"
                            >
                              ×
                            </button>

                            {idx === 0 && (
                                <div className="absolute bottom-0 left-0 right-0 bg-[#355872]/90 text-white text-[10px] font-bold text-center py-1 uppercase tracking-wider">
                                  Portada
                                </div>
                            )}
                          </div>
                      ))}
                    </div>
                )}
              </div>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex flex-wrap gap-3 items-center">
              <button
                  type="submit"
                  disabled={loading || uploading}
                  className="bg-[#355872] text-white rounded-3xl px-6 py-3 font-semibold hover:bg-[#2a465c] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading || uploading ? 'Guardando...' : (isEditing ? 'Guardar cambios' : 'Publicar producto')}
              </button>
              <button type="button" onClick={() => navigate('/marketplace')} className="text-[#355872] font-semibold hover:underline">
                Volver al marketplace
              </button>
            </div>
          </form>
        </div>
      </div>
  );
}