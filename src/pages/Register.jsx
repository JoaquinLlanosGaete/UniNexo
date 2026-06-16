import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import countries from 'i18n-iso-countries';
import esLocale from 'i18n-iso-countries/langs/es.json';
import { authApi } from '../services/api';
import { CAREER_OPTIONS } from '../constants/careers';

countries.registerLocale(esLocale);
const COUNTRY_OPTIONS = Object.values(countries.getNames('es'));

const INSTITUTION_OPTIONS = [
  { id: 1, label: 'PUCV', domain: 'pucv.cl' },
  { id: 2, label: 'USM', domain: 'usm.cl' },
  { id: 3, label: 'UV', domain: 'uv.cl' },
];

export default function Register() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [nombre, setNombre] = useState('');
  const [carrera, setCarrera] = useState('');
  const [pais, setPais] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState('');
  const [institucionId, setInstitucionId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!email || !password || !nombre) {
      setError('Debes completar nombre, email y contraseña.');
      return;
    }
    if (!carrera || !pais || !fechaNacimiento || !institucionId) {
      setError('Debes completar carrera, país, fecha de nacimiento e institución.');
      return;
    }

    try {
      setLoading(true);
      const data = await authApi.register({
        email,
        password,
        nombre,
        carrera,
        pais,
        fecha_nacimiento: fechaNacimiento,
        institucion_id: Number(institucionId),
      });

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      // Alerta indicando que revise su correo real
      alert('¡Registro exitoso! Hemos enviado un enlace de verificación a tu correo electrónico. Por favor, revísalo para verificar tu cuenta.');

      navigate('/profile');
    } catch (apiError) {
      setError(apiError.message || 'No fue posible crear la cuenta.');
    } finally {
      setLoading(false);
    }
  };

  return (
      <div className="min-h-screen flex items-center justify-center bg-[#355872] p-4">
        <form onSubmit={handleSubmit} className="bg-white rounded-[32px] shadow-2xl w-full max-w-[520px] p-10 flex flex-col gap-5">
          <h1 className="text-2xl font-bold text-[#355872]">Crear cuenta</h1>

          <label className="flex flex-col gap-2 text-sm text-[#355872] font-semibold">
            Nombre completo
            <input
                type="text"
                value={nombre}
                onChange={(event) => setNombre(event.target.value)}
                className="border border-gray-300 rounded-xl px-4 py-2 outline-none focus:border-[#7AAACE]"
                placeholder="Nombre Apellido"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-[#355872] font-semibold">
            Carrera
            <select
                value={carrera}
                onChange={(event) => setCarrera(event.target.value)}
                className="border border-gray-300 rounded-xl px-4 py-2 outline-none focus:border-[#7AAACE]"
            >
              <option value="">Selecciona una carrera</option>
              {CAREER_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm text-[#355872] font-semibold">
            País
            <select
                value={pais}
                onChange={(event) => setPais(event.target.value)}
                className="border border-gray-300 rounded-xl px-4 py-2 outline-none focus:border-[#7AAACE]"
            >
              <option value="">Selecciona un país</option>
              {COUNTRY_OPTIONS.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm text-[#355872] font-semibold">
            Fecha de nacimiento
            <input
                type="date"
                value={fechaNacimiento}
                onChange={(event) => setFechaNacimiento(event.target.value)}
                className="border border-gray-300 rounded-xl px-4 py-2 outline-none focus:border-[#7AAACE]"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-[#355872] font-semibold">
            Institución
            <select
                value={institucionId}
                onChange={(event) => setInstitucionId(event.target.value)}
                className="border border-gray-300 rounded-xl px-4 py-2 outline-none focus:border-[#7AAACE]"
            >
              <option value="">Selecciona una institución</option>
              {INSTITUTION_OPTIONS.map((institution) => (
                  <option key={institution.id} value={institution.id}>
                    {institution.label}
                  </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm text-[#355872] font-semibold">
            Email
            <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="border border-gray-300 rounded-xl px-4 py-2 outline-none focus:border-[#7AAACE]"
                placeholder="nombre@correo.edu"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-[#355872] font-semibold">
            Contraseña
            <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="border border-gray-300 rounded-xl px-4 py-2 outline-none focus:border-[#7AAACE]"
                placeholder="********"
            />
          </label>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
              type="submit"
              disabled={loading}
              className="bg-[#355872] text-white rounded-xl py-2.5 font-semibold hover:bg-[#2a465c] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Creando cuenta...' : 'Registrarse'}
          </button>

          <p className="text-sm text-center text-gray-500">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-[#355872] font-semibold hover:underline">
              Inicia sesión
            </Link>
          </p>
        </form>
      </div>
  );
}