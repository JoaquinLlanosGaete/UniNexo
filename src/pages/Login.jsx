import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logoUniversitario from '../assets/logoPucv.png';
import { authApi } from '../services/api';

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Debes ingresar email y password.');
      return;
    }

    try {
      setLoading(true);
      const data = await authApi.login({ email, password });

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      navigate('/');
    } catch (apiError) {
      setError(apiError.message || 'No fue posible iniciar sesion.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#355872] p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-[32px] shadow-2xl w-full max-w-[520px] p-10 flex flex-col gap-5"
      >
        <h1 className="text-2xl font-bold text-[#355872]">Iniciar sesion</h1>

        <img src={logoUniversitario} alt="PUCV" className="w-full max-h-20 object-contain" />

        <label className="flex flex-col gap-2 text-sm text-[#355872] font-semibold">
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="border border-gray-300 rounded-xl px-4 py-2 outline-none focus:border-[#7AAACE]"
            placeholder="nombre@correo.com"
            autoComplete="email"
          />
        </label>

        <label className="flex flex-col gap-2 text-sm text-[#355872] font-semibold">
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="border border-gray-300 rounded-xl px-4 py-2 outline-none focus:border-[#7AAACE]"
            placeholder="********"
            autoComplete="current-password"
          />
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="bg-[#355872] text-white rounded-xl py-2.5 font-semibold hover:bg-[#2a465c] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? 'Ingresando...' : 'Ingresar'}
        </button>

        <p className="text-sm text-center text-gray-500">
          ¿No tienes una cuenta?{' '}
          <Link to="/register" className="text-[#355872] font-semibold hover:underline">
            Regístrate aquí
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Login;
