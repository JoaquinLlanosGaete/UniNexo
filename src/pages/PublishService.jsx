import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { servicesApi, uploadApi } from '../services/api';

const MATERIAS_OPTIONS = [
  "Animación", "Arquitectura", "Derecho", "Diseño", "Economía", "Eléctrica",
  "Electrónica", "Estadística", "Física", "Ilustración", "Informática",
  "Inglés", "Matemáticas", "Mecánica", "Periodismo", "Programación", "Publicidad", "Química"
].sort();

export default function PublishService() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [titulo, setTitulo] = useState('');
  const [materiasSeleccionadas, setMateriasSeleccionadas] = useState([]); // AHORA ES UN ARRAY
  const [precioHora, setPrecioHora] = useState('');
  const [disponibilidad, setDisponibilidad] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [imagenes, setImagenes] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEditing);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  useEffect(() => {
    if (isEditing) {
      const fetchService = async () => {
        try {
          const data = await servicesApi.get(id);
          const service = data.service || data;

          setTitulo(service.titulo || '');
          setPrecioHora(service.precio_hora || '');
          setDisponibilidad(service.disponibilidad_horaria || '');
          setDescripcion(service.descripcion || '');

          // Cargar las materias como un array si vienen en un string separadas por comas
          setMateriasSeleccionadas(service.materia ? service.materia.split(',').map(m => m.trim()) : []);

          const loadedImages = service.imagenes?.length > 0
              ? service.imagenes.map(img => img.url_imagen || img)
              : (service.url_portada ? [service.url_portada] : []);

          setImagenes(loadedImages);
        } catch (err) {
          setError('Error al cargar la información del servicio.');
        } finally {
          setInitialLoading(false);
        }
      };
      fetchService();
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
      alert(err.message || 'Error al subir las imágenes');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const handleRemoveImage = (indexToRemove) => {
    setImagenes(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Función para alternar materias seleccionadas
  const toggleMateria = (mat) => {
    setMateriasSeleccionadas(prev =>
        prev.includes(mat) ? prev.filter(m => m !== mat) : [...prev, mat]
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!token) {
      navigate('/login');
      return;
    }

    if (!titulo || !precioHora || !disponibilidad || !descripcion) {
      setError('Completa todos los campos obligatorios.');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        titulo,
        materia: materiasSeleccionadas.join(', '), // Enviar al backend como "Diseño, Inglés, Programación"
        precio_hora: Number(precioHora),
        disponibilidad_horaria: disponibilidad,
        descripcion,
        imagenes: imagenes,
      };

      if (isEditing) {
        await servicesApi.update(id, payload, token);
        navigate('/services');
      } else {
        await servicesApi.create(payload, token);
        navigate('/services');
      }
    } catch (apiError) {
      setError(apiError.message || `No fue posible ${isEditing ? 'editar' : 'publicar'} el servicio.`);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return <div className="min-h-screen bg-[#f7fbff] flex items-center justify-center text-gray-700">Cargando datos del servicio...</div>;
  }

  return (
      <div className="min-h-screen bg-[#f7fbff] text-gray-800 py-10">
        <div className="max-w-3xl mx-auto bg-white rounded-[32px] shadow-2xl p-10">
          <h1 className="text-3xl font-bold text-[#355872] mb-4">
            {isEditing ? 'Editar servicio' : 'Publicar un servicio'}
          </h1>
          <p className="text-gray-500 mb-8">
            {isEditing ? 'Actualiza la información de tu servicio para atraer a más estudiantes.' : 'Comparte tus habilidades con otros estudiantes y recibe solicitudes de contacto.'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Título del servicio *</label>
              <input
                  value={titulo}
                  onChange={(event) => setTitulo(event.target.value)}
                  className="w-full border border-gray-300 rounded-3xl px-4 py-3 outline-none focus:border-[#7AAACE]"
                  placeholder="Ej: Tutor de cálculo y álgebra"
              />
            </div>

            {/* SECCIÓN MATERIAS MULTISELECCIONABLES */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Materia (Opcional - Puedes seleccionar varias)</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 border border-gray-200 rounded-3xl p-5 bg-[#fcfdfa]">
                {MATERIAS_OPTIONS.map((mat) => (
                    <label key={mat} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-50 p-1 rounded transition-colors">
                      <input
                          type="checkbox"
                          checked={materiasSeleccionadas.includes(mat)}
                          onChange={() => toggleMateria(mat)}
                          className="w-4 h-4 rounded text-[#355872] focus:ring-[#355872] border-gray-300 cursor-pointer"
                      />
                      <span className="truncate">{mat}</span>
                    </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Precio por hora *</label>
                <input
                    type="number"
                    value={precioHora}
                    onChange={(event) => setPrecioHora(event.target.value)}
                    className="w-full border border-gray-300 rounded-3xl px-4 py-3 outline-none focus:border-[#7AAACE]"
                    placeholder="Ej: 12000"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Disponibilidad *</label>
                <input
                    value={disponibilidad}
                    onChange={(event) => setDisponibilidad(event.target.value)}
                    className="w-full border border-gray-300 rounded-3xl px-4 py-3 outline-none focus:border-[#7AAACE]"
                    placeholder="Ej: Lunes y miércoles tardes"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Descripción *</label>
              <textarea
                  value={descripcion}
                  onChange={(event) => setDescripcion(event.target.value)}
                  className="w-full border border-gray-300 rounded-3xl px-4 py-3 outline-none focus:border-[#7AAACE] min-h-[160px]"
                  placeholder="Describe tu experiencia y qué ofreces."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Imágenes (Opcional - Máx 5)</label>
              <input
                  type="file"
                  multiple
                  accept="image/jpeg, image/png, image/webp"
                  onChange={handleFileUpload}
                  disabled={uploading || loading || imagenes.length >= 5}
                  className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-[#eaf3f8] file:text-[#355872] hover:file:bg-[#d9e8f0]"
              />
              {uploading && <p className="text-sm text-gray-500 mt-2">Subiendo imágenes...</p>}

              {imagenes.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-3">
                    {imagenes.map((url, idx) => (
                        <div key={idx} className="relative w-20 h-20 rounded-xl overflow-hidden border border-gray-200">
                          <img src={url} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
                          <button
                              type="button"
                              onClick={() => handleRemoveImage(idx)}
                              className="absolute top-1 right-1 bg-black/60 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-black"
                          >
                            ×
                          </button>
                        </div>
                    ))}
                  </div>
              )}
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex flex-wrap gap-3 items-center mt-6">
              <button
                  type="submit"
                  disabled={loading || uploading}
                  className="bg-[#355872] text-white rounded-3xl px-6 py-3 font-semibold hover:bg-[#2a465c] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading || uploading ? 'Guardando...' : (isEditing ? 'Guardar cambios' : 'Publicar servicio')}
              </button>
              <button type="button" onClick={() => navigate('/services')} className="text-[#355872] font-semibold hover:underline">
                Volver a servicios
              </button>
            </div>
          </form>
        </div>
      </div>
  );
}