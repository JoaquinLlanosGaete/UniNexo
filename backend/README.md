# UNINEXO Backend

Backend API para la plataforma UNINEXO - Conexión entre tutores y estudiantes universitarios.

## Características

- 🔐 **Autenticación JWT** - Seguridad con tokens
- 👥 **Gestión de Usuarios** - Roles (student, tutor, seller, admin)
- 📚 **Servicios de Tutoría** - Tutores ofrecen servicios
- 🛍️ **Marketplace** - Venta de productos académicos
- ⭐ **Reseñas y Ratings** - Sistema de evaluaciones
- 🔍 **Búsqueda y Filtros** - Búsqueda avanzada de servicios y productos
- 🗄️ **PostgreSQL + Sequelize ORM** - Base de datos robusta y escalable

## Requisitos

- Node.js (v14 o superior)
- npm o yarn
- PostgreSQL (v12 o superior)

## Instalación

### 1. Clonar el repositorio (si es necesario)

```bash
cd backend
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Copiar `.env.example` a `.env` y configurar:

```bash
cp .env.example .env
```

Editar `.env`:

```env
# Base de datos
DB_HOST=localhost
DB_PORT=5432
DB_NAME=uninexo_db
DB_USER=postgres
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_super_secret_key_change_in_production
JWT_EXPIRE=7d

# Puerto del servidor
PORT=5000

# CORS
CORS_ORIGIN=http://localhost:5173
```

### 4. Crear la base de datos PostgreSQL

```sql
CREATE DATABASE uninexo_db;
```

### 5. Ejecutar el servidor

**Desarrollo (con nodemon)**:
```bash
npm run dev
```

**Producción**:
```bash
npm start
```

El servidor estará disponible en `http://localhost:5000`

## Estructura del Proyecto

```
backend/
├── config/
│   └── database.js          # Configuración de Sequelize
├── controllers/
│   ├── authController.js    # Autenticación y perfil
│   ├── serviceController.js # Gestión de servicios
│   └── productController.js # Gestión de productos
├── middleware/
│   ├── auth.js              # JWT y autorización
│   └── errorHandler.js      # Manejo de errores
├── models/
│   ├── User.js              # Modelo de usuario
│   ├── Service.js           # Modelo de servicio
│   ├── Product.js           # Modelo de producto
│   ├── Order.js             # Modelo de orden
│   ├── Review.js            # Modelo de reseña
│   └── index.js             # Relaciones entre modelos
├── routes/
│   ├── authRoutes.js        # Rutas de autenticación
│   ├── serviceRoutes.js     # Rutas de servicios
│   └── productRoutes.js     # Rutas de productos
├── server.js                # Punto de entrada
├── .env.example             # Variables de entorno
└── package.json             # Dependencias
```

## Endpoints de la API

### Autenticación

- `POST /api/auth/register` - Registrar nuevo usuario
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Obtener perfil (requiere token)

### Servicios (Tutoría)

- `GET /api/services` - Listar servicios (con filtros)
- `GET /api/services/:id` - Obtener detalles de un servicio
- `POST /api/services` - Crear servicio (requiere token, role: tutor)
- `PUT /api/services/:id` - Actualizar servicio (requiere token)
- `DELETE /api/services/:id` - Eliminar servicio (requiere token)

### Productos

- `GET /api/products` - Listar productos (con filtros)
- `GET /api/products/:id` - Obtener detalles de un producto
- `POST /api/products` - Crear producto (requiere token)
- `PUT /api/products/:id` - Actualizar producto (requiere token)
- `DELETE /api/products/:id` - Eliminar producto (requiere token)

## Ejemplo de Uso

### Registrarse

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@example.com",
    "password": "password123",
    "passwordConfirm": "password123",
    "firstName": "Juan",
    "lastName": "Pérez",
    "role": "student"
  }'
```

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@example.com",
    "password": "password123"
  }'
```

### Listar servicios

```bash
curl http://localhost:5000/api/services?subject=Calculo&minPrice=5000&maxPrice=20000
```

### Crear un servicio (requiere token)

```bash
curl -X POST http://localhost:5000/api/services \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title": "Tutoría de Cálculo",
    "description": "Ayuda en Cálculo I y II",
    "subject": "Calculo",
    "price": 15000,
    "priceUnit": "hour",
    "category": "tutoring"
  }'
```

## Roles de Usuario

- **student** - Estudiante que busca tutoría o compra productos
- **tutor** - Profesor que ofrece servicios de tutoría
- **seller** - Vendedor de productos en el marketplace
- **admin** - Administrador del sistema

## Migraciones y Sincronización

La aplicación sincroniza automáticamente los modelos con la base de datos al iniciar. Para cambios en modelos:

1. Editar el modelo en `/models`
2. Reiniciar el servidor
3. Las columnas se crearán/actualizarán automáticamente

## Seguridad

- ✓ Contraseñas hasheadas con bcrypt
- ✓ JWT para autenticación
- ✓ Validación de entrada
- ✓ CORS configurado
- ✓ Middleware de autorización

## Troubleshooting

### Error de conexión a PostgreSQL

```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solución**: Verificar que PostgreSQL esté corriendo:

```bash
# Windows
psql -U postgres

# Linux/Mac
brew services start postgresql
```

### Error: password authentication failed

**Solución**: Verificar las credenciales en `.env`:

```env
DB_USER=postgres
DB_PASSWORD=your_actual_password
```

### Puerto 5000 en uso

**Solución**: Cambiar puerto en `.env`:

```env
PORT=5001
```