import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { servicesApi } from '../services/api';

export default function PublishService() {
  const navigate = useNavigate();
  const { id } = useParams(); // Detecta si hay un ID en la URL para Editar
  const isEditing = Boolean(id);

  const [titulo, setTitulo] = useState('');
  const [materia, setMateria] = useState('');
  const [precioHora, setPrecioHora] = useState('');
  const [disponibilidad, setDisponibilidad] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEditing);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  // Cargar datos si estamos editando
  useEffect(() => {
    if (isEditing) {
      const fetchService = async () => {
        try {
          const data = await servicesApi.get(id);
          // Ajusta esta línea según cómo devuelva el servicio tu backend
          const service = data.service || data;

          setTitulo(service.titulo || '');
          setMateria(service.materia || '');
          setPrecioHora(service.precio_hora || '');
          setDisponibilidad(service.disponibilidad_horaria || '');
          setDescripcion(service.descripcion || '');
        } catch (err) {
          setError('Error al cargar la información del servicio.');
        } finally {
          setInitialLoading(false);
        }
      };
      fetchService();
    }
  }, [id, isEditing]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!token) {
      navigate('/login');
      return;
    }

    if (!titulo || !materia || !precioHora || !disponibilidad || !descripcion) {
      setError('Completa todos los campos obligatorios.');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        titulo,
        materia,
        precio_hora: Number(precioHora),
        disponibilidad_horaria: disponibilidad,
        descripcion,
      };

      if (isEditing) {
        await servicesApi.update(id, payload, token);
        navigate('/services'); // O navigate(`/services/${id}`)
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
              <label className="block text-sm font-semibold text-gray-700 mb-2">Título del servicio</label>
              <input
                  value={titulo}
                  onChange={(event) => setTitulo(event.target.value)}
                  className="w-full border border-gray-300 rounded-3xl px-4 py-3 outline-none focus:border-[#7AAACE]"
                  placeholder="Ej: Tutor de cálculo y álgebra"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Materia</label>
              <input
                  value={materia}
                  onChange={(event) => setMateria(event.target.value)}
                  className="w-full border border-gray-300 rounded-3xl px-4 py-3 outline-none focus:border-[#7AAACE]"
                  placeholder="Ej: Matemáticas"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Precio por hora</label>
                <input
                    type="number"
                    value={precioHora}
                    onChange={(event) => setPrecioHora(event.target.value)}
                    className="w-full border border-gray-300 rounded-3xl px-4 py-3 outline-none focus:border-[#7AAACE]"
                    placeholder="Ej: 12000"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Disponibilidad</label>
                <input
                    value={disponibilidad}
                    onChange={(event) => setDisponibilidad(event.target.value)}
                    className="w-full border border-gray-300 rounded-3xl px-4 py-3 outline-none focus:border-[#7AAACE]"
                    placeholder="Ej: Lunes y miércoles tardes"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Descripción</label>
              <textarea
                  value={descripcion}
                  onChange={(event) => setDescripcion(event.target.value)}
                  className="w-full border border-gray-300 rounded-3xl px-4 py-3 outline-none focus:border-[#7AAACE] min-h-[160px]"
                  placeholder="Describe tu experiencia y qué ofreces."
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex flex-wrap gap-3 items-center">
              <button
                  type="submit"
                  disabled={loading}
                  className="bg-[#355872] text-white rounded-3xl px-6 py-3 font-semibold hover:bg-[#2a465c] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? 'Guardando...' : (isEditing ? 'Guardar cambios' : 'Publicar servicio')}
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