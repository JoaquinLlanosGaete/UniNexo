import './Login/Login.css';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logoUniversitario from '/logoPucv.webp';
import { authApi } from '../services/api.js';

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
    <div className="login-wrapper">
      <form className="login-form" onSubmit={handleSubmit}>

        {/* Fila superior */}
        <div className="login-form__topbar">
          <Link to="/" className="login-form__back">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Volver
          </Link>
          <img src={logoUniversitario} alt="PUCV" className="login-form__logo" />
        </div>

        {/* Logo UNINEXO */}
        <h1 className="login-form__brand">
          <span className="login-form__brand-uni">UNI</span>
          <span className="login-form__brand-nexo">NEXO</span>
        </h1>

        {/* Correo */}
        <div className="login-form__field">
          <span className="login-form__field-label">Correo Academico</span>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="login-form__input"
            placeholder="nombre.apellido.a@mail.pucv.cl"
            autoComplete="email"
          />
        </div>

        {/* Contraseña */}
        <div className="login-form__field">
          <span className="login-form__field-label">Contraseña</span>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="login-form__input"
            placeholder="••••••••"
            autoComplete="current-password"
          />
        </div>

        {error && <p className="login-form__error">{error}</p>}

        <button type="submit" className="login-form__submit" disabled={loading}>
          {loading ? 'Ingresando...' : 'Iniciar Sesión'}
        </button>

        <p className="login-form__footer">
          ¿No tienes una cuenta?{' '}
          <Link to="/register">Regístrate aquí</Link>
        </p>

      </form>
    </div>
  );
}

export default Login;
