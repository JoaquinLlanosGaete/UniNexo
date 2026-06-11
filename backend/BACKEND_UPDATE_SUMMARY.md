# 🎯 ACTUALIZACIÓN - BACKEND UNINEXO CON SCHEMA REAL

## 📋 ¿Qué cambió?

Tu backend ha sido **completamente actualizado** para usar el schema real de PostgreSQL que compartiste. Se implementaron:

### ✅ Cambios Realizados

1. **Todos los modelos Sequelize sincronizados** con el schema SQL:
   - Usuario (con cifrado de contraseña bcrypt)
   - Institución
   - Publicación
   - Servicio Freelance
   - Producto Marketplace
   - Email Verificado
   - Conversación
   - Mensaje
   - Calificación
   - Publicación Guardada
   - Imagen Publicación
   - Log Auditoría

2. **Todas las relaciones** correctamente definidas entre modelos

3. **Archivos SQL listos**:
   - `setup_database.sql` - Script para crear toda la BD con índices

4. **Documentación clara**:
   - `POSTGRESQL_SETUP.md` - Guía paso a paso para instalar PostgreSQL

### 📂 Nuevos/Actualizados en `/backend/models/`:
```
✓ Institucion.js
✓ Usuario.js (actualizado)
✓ Publicacion.js
✓ ServicioFreelance.js
✓ ProductoMarketplace.js
✓ EmailVerificado.js
✓ Conversacion.js
✓ Mensaje.js
✓ Calificacion.js
✓ PublicacionGuardada.js
✓ ImagenPublicacion.js
✓ LogAuditoria.js
✓ index.js (actualizado con todas las relaciones)
```

---

## 🚀 PRÓXIMOS PASOS

### 1️⃣ Instalar PostgreSQL (SI NO LO HAS HECHO YA)

Ve a: `backend/POSTGRESQL_SETUP.md`

Resumen rápido para Windows:
```bash
# 1. Descarga: https://www.postgresql.org/download/windows/
# 2. Instala con contraseña "postgres"
# 3. Verifica:
& "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres -c "SELECT version();"
```

### 2️⃣ Crear la Base de Datos

```powershell
# Abre PowerShell y conectate a PostgreSQL
& "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres

# Dentro de psql, ejecuta:
CREATE DATABASE uninexo_db;
\q
```

### 3️⃣ Importar el Schema

```powershell
cd "E:\intellij projects\UniNexo\UniNexo\backend"

& "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres -d uninexo_db -f setup_database.sql
```

**Resultado esperado:**
```
CREATE TABLE
CREATE INDEX
... (muchas líneas)
✓ Completado sin errores
```

### 4️⃣ Verificar que todo está bien

```powershell
# Listar todas las tablas
& "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres -d uninexo_db -c "\dt"
```

Deberías ver:
```
 institucion
 usuarios
 email_verificados
 publicaciones
 servicios_freelance
 productos_marketplace
 imagenes_publicacion
 conversaciones
 mensajes
 calificaciones
 publicaciones_guardadas
 log_auditoria
```

### 5️⃣ Iniciar el Backend

```powershell
cd backend

# Instala si es necesario (primera vez)
npm install

# Inicia el servidor
npm run dev
```

**Resultado esperado:**
```
✓ Database connection established
✓ Server running on http://localhost:5000
✓ CORS enabled for http://localhost:5173
```

---

## 🔑 Endpoints Base

Con el nuevo schema, ahora tienes:

### Autenticación
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Obtener perfil (protegido)

### Próximas fases a implementar
- `GET/POST /api/publicaciones` - Listar/crear publicaciones
- `GET/POST /api/servicios` - Listar/crear servicios freelance
- `GET/POST /api/productos` - Listar/crear productos
- `GET/POST /api/conversaciones` - Chat/mensajería
- `GET/POST /api/calificaciones` - Reseñas

---

## 📝 Body de Ejemplo para Register

```json
{
  "email": "usuario@pucv.cl",
  "password": "contraseña123",
  "nombre": "Juan Pérez",
  "carrera": "Ingeniería Civil Informática",
  "institucion_id": 1
}
```

---

## ⚠️ IMPORTANTE

### Si PostgreSQL aún no está instalado:

1. **Descarga** desde: https://www.postgresql.org/download/windows/
   - Selecciona PostgreSQL 15 o superior
   - Port: `5432`
   - Password: `postgres` (anótalo)

2. **Después de instalar**, sigue los pasos arriba

### Si tienes error "Connection refused":

```
Significa que PostgreSQL NO está corriendo
Solución: Abre Windows Services y busca "postgresql"
Click derecho → Properties → Startup type: Automatic
Luego: Click en "Start"
```

### Si tienes error "password authentication failed":

```
Significa que la contraseña es incorrecta
Verifica que en .env tengas: DB_PASSWORD=postgres
(la que elegiste durante la instalación)
```

---

## 📊 Diagrama del Schema

```
INSTITUCIONES (1)
     ↓
  USUARIOS (M) ← Punto central
     ↓ ↓ ↓ ↓
     ├── PUBLICACIONES → SERVICIOS_FREELANCE
     │                ├→ PRODUCTOS_MARKETPLACE
     │                ├→ IMAGENES_PUBLICACION
     │                └→ CALIFICACIONES
     │
     ├── EMAIL_VERIFICADOS
     ├── CONVERSACIONES ↔ MENSAJES
     ├── PUBLICACIONES_GUARDADAS
     └── LOG_AUDITORIA
```

---

## ✅ Verificación Final

Una vez completados todos los pasos:

1. ✓ PostgreSQL corriendo
2. ✓ Base de datos `uninexo_db` creada
3. ✓ Todas las tablas importadas
4. ✓ Backend iniciado en http://localhost:5000
5. ✓ API respondiendo en /api/health

---

## 📞 Checklist de Instalación

- [ ] PostgreSQL instalado
- [ ] Base de datos `uninexo_db` creada
- [ ] Schema importado (setup_database.sql)
- [ ] Archivo `.env` configurado correctamente
- [ ] Backend iniciado (`npm run dev`)
- [ ] API respondiendo (`/api/health`)
- [ ] Puedo hacer login/register

---

## 🎉 ¡LISTO!

Una vez completado todo esto, tu backend estará:
- ✓ Completamente sincronizado con el schema real
- ✓ Con todas las tablas y relaciones
- ✓ Listo para implementar los endpoints del resto de funcionalidades
- ✓ Listo para conectar con el frontend

**¡Adelante con la implementación! 🚀**

