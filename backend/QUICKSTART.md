# 🚀 Guía de Inicio Rápido - Backend UNINEXO

## Paso 1: Configurar PostgreSQL

### Windows
1. Descargar PostgreSQL desde: https://www.postgresql.org/download/windows/
2. Instalar con contraseña `postgres` para el usuario `postgres`
3. Verificar que está instalado:
```bash
psql --version
```

### Mac
```bash
brew install postgresql
brew services start postgresql
```

### Linux
```bash
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

## Paso 2: Crear la Base de Datos

```bash
# Conectar a PostgreSQL
psql -U postgres

# Dentro de psql, ejecutar:
CREATE DATABASE uninexo_db;

# Salir con:
\q
```

## Paso 3: Configurar el Backend

```bash
cd backend

# Copiar archivo .env (ya viene configurado)
# Editar si es necesario con tus credenciales de PostgreSQL

# Instalar dependencias
npm install

# Ejecutar seed con datos de ejemplo
npm run seed

# Iniciar el servidor en desarrollo
npm run dev
```

El servidor debería mostrarte:
```
✓ Database synchronized
✓ Server running on http://localhost:5000
✓ CORS enabled for http://localhost:5173
```

## Paso 4: Conectar el Frontend

En el frontend (carpeta raíz), instalar axios:
```bash
npm install axios
```

Crear archivo `src/services/api.js`:
```javascript
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Agregar token a cada request si existe
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;
```

## Paso 5: Implementar Login en Frontend

Editar `src/pages/Login.jsx`:

```javascript
import { useState } from 'react';
import API from '../services/api';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await API.post('/auth/login', { email, password });
      
      // Guardar token y usuario
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      // Redirigir a home
      window.location.href = '/';
    } catch (err) {
      setError(err.response?.data?.message || 'Error durante el login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#355872] p-4">
      <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-[520px] p-12 flex flex-col">
        <h2 className="text-3xl font-bold text-[#355872] mb-8 text-center">Iniciar Sesión</h2>
        
        {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}
        
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            placeholder="Correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg"
            required
          />
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#355872] text-white py-3 rounded-lg font-bold hover:bg-[#2c475d]"
          >
            {loading ? 'Cargando...' : 'Iniciar Sesión'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
```

## Paso 6: Obtener Servicios en Frontend

En `src/pages/Services.jsx`:

```javascript
import { useEffect, useState } from 'react';
import API from '../services/api';

function Services() {
  const [servicios, setServicios] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServicios = async () => {
      try {
        const response = await API.get('/services?limit=12');
        setServicios(response.data.services);
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchServicios();
  }, []);

  if (loading) return <div className="text-center p-8">Cargando...</div>;

  return (
    <div className="grid grid-cols-4 gap-6">
      {servicios.map((srv) => (
        <div key={srv.id} className="bg-white border rounded-2xl p-4">
          <h3 className="font-bold text-[#355872]">{srv.title}</h3>
          <p className="text-gray-500 text-sm">{srv.subject}</p>
          <p className="font-bold text-lg text-[#355872] mt-2">${srv.price} / {srv.priceUnit}</p>
          <p className="text-gray-400 text-sm">⭐ {srv.rating}</p>
        </div>
      ))}
    </div>
  );
}

export default Services;
```

## Datos de Prueba

Después de ejecutar `npm run seed`, puedes usar:

- **Estudiante**: 
  - Email: `estudiante@example.com`
  - Password: `password123`

- **Tutor 1**: 
  - Email: `tutor1@example.com`
  - Password: `password123`

- **Tutor 2**: 
  - Email: `tutor2@example.com`
  - Password: `password123`

- **Vendedor**:
  - Email: `vendedor@example.com`
  - Password: `password123`

## Verificar que funciona

### Terminal 1: Backend
```bash
cd backend
npm run dev
```

### Terminal 2: Frontend
```bash
npm run dev
```

### Navegar a
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api/health

Si ves `{"message":"Server is running"}`, ¡está todo bien! ✓

## Troubleshooting

### Error: "connect ECONNREFUSED"
- PostgreSQL no está corriendo
- Windows: Abrir Services y iniciar PostgreSQL
- Mac/Linux: `brew services start postgresql` o `sudo systemctl start postgresql`

### Error: "password authentication failed"
- Verificar credenciales en `.env`
- Usuario por defecto: `postgres`
- Contraseña por defecto: `postgres`

### Puerto 5000 en uso
- Cambiar `PORT=5001` en `.env`

### Database error
- Verificar que la base de datos `uninexo_db` existe
- Ejecutar nuevamente: `npm run seed`

## Próximos pasos

1. Implementar registro de usuarios en frontend
2. Crear componentes para crear/listar servicios
3. Implementar marketplace de productos
4. Agregar sistema de carrito de compras
5. Implementar pagos
6. Agregar chat/mensajería

---

¡Ahora estás listo para desarrollar! Cualquier pregunta, consulta la documentación en API_DOCUMENTATION.md

