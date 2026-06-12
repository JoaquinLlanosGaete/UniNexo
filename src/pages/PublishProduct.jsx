import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { productsApi } from '../services/api';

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
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categoria, setCategoria] = useState('');
  const [precio, setPrecio] = useState('');
  const [estadoArticulo, setEstadoArticulo] = useState('');
  const [imagen, setImagen] = useState('');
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

    if (!titulo || !descripcion || !categoria || !precio || !estadoArticulo) {
      setError('Completa todos los campos obligatorios.');
      return;
    }

    try {
      setLoading(true);
      await productsApi.create({
        titulo,
        descripcion,
        categoria,
        precio: Number(precio),
        estado_articulo: estadoArticulo,
        imagenes: imagen ? [imagen] : [],
      }, token);
      navigate('/marketplace');
    } catch (apiError) {
      setError(apiError.message || 'No fue posible publicar el producto.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7fbff] text-gray-800 py-10">
      <div className="max-w-3xl mx-auto bg-white rounded-[32px] shadow-2xl p-10">
        <h1 className="text-3xl font-bold text-[#355872] mb-4">Publicar un producto</h1>
        <p className="text-gray-500 mb-8">Comparte lo que ya no necesitas con otros estudiantes.</p>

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
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Precio</label>
              <input
                type="number"
                value={precio}
                onChange={(event) => setPrecio(event.target.value)}
                className="w-full border border-gray-300 rounded-3xl px-4 py-3 outline-none focus:border-[#7AAACE]"
                placeholder="Ej: 18000"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Imagen (URL)</label>
              <input
                value={imagen}
                onChange={(event) => setImagen(event.target.value)}
                className="w-full border border-gray-300 rounded-3xl px-4 py-3 outline-none focus:border-[#7AAACE]"
                placeholder="https://..."
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex flex-wrap gap-3 items-center">
            <button
              type="submit"
              disabled={loading}
              className="bg-[#355872] text-white rounded-3xl px-6 py-3 font-semibold hover:bg-[#2a465c] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'Publicando...' : 'Publicar producto'}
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
