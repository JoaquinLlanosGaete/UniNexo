import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { servicesApi } from '../services/api';

export default function PublishService() {
  const navigate = useNavigate();
  const [titulo, setTitulo] = useState('');
  const [materia, setMateria] = useState('');
  const [precioHora, setPrecioHora] = useState('');
  const [disponibilidad, setDisponibilidad] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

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
      await servicesApi.create({
        titulo,
        materia,
        precio_hora: Number(precioHora),
        disponibilidad_horaria: disponibilidad,
        descripcion,
      }, token);
      navigate('/services');
    } catch (apiError) {
      setError(apiError.message || 'No fue posible publicar el servicio.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7fbff] text-gray-800 py-10">
      <div className="max-w-3xl mx-auto bg-white rounded-[32px] shadow-2xl p-10">
        <h1 className="text-3xl font-bold text-[#355872] mb-4">Publicar un servicio</h1>
        <p className="text-gray-500 mb-8">Comparte tus habilidades con otros estudiantes y recibe solicitudes de contacto.</p>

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
              {loading ? 'Publicando...' : 'Publicar servicio'}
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
