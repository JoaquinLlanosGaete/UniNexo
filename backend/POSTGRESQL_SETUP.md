# 🗄️ INSTALACIÓN Y CONFIGURACIÓN DE POSTGRESQL - UNINEXO

## Paso 1: Descargar e Instalar PostgreSQL

### Windows 10/11

1. Descarga el instalador desde: https://www.postgresql.org/download/windows/
2. **Selecciona PostgreSQL 13+** (recomendado: 15 o 16)
3. Ejecuta el instalador y sigue estos pasos:
   - **Install Directory**: `C:\Program Files\PostgreSQL\16` (o la versión que descargues)
   - **Port**: `5432` (por defecto)
   - **Locale**: Spanish, Español
   - **Password**: `postgres` (anótalo bien, lo usaremos después)
   - **Check**: ✓ Launch Stack Builder at exit (NO es necesario)

4. **Verifica la instalación** abriendo PowerShell y ejecuta:
   ```powershell
   & "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres -c "SELECT version();"
   ```
   
   Si ves la versión de PostgreSQL, ¡está instalado correctamente!

### Mac
```bash
brew install postgresql@16
brew services start postgresql@16
```

### Linux (Debian/Ubuntu)
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

---

## Paso 2: Crear la Base de Datos

### Windows (PowerShell)

```powershell
# 1. Conectarse a PostgreSQL como administrador
& "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres

# Te pedirá contraseña, ingresa: postgres
```

Dentro de psql, ejecuta:
```sql
-- Crear la base de datos
CREATE DATABASE uninexo_db;

-- Verificar que se creó
\l

-- Conectarse a la nueva base de datos
\c uninexo_db

-- Salir
\q
```

### Mac/Linux
```bash
# Conectarse
psql -U postgres

# Dentro de psql:
CREATE DATABASE uninexo_db;
\c uninexo_db
\q
```

---

## Paso 3: Importar el Schema

### Windows (PowerShell)

```powershell
# Desde la carpeta backend del proyecto:
cd "E:\intellij projects\UniNexo\UniNexo\backend"

# Ejecutar el script SQL
& "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres -d uninexo_db -f setup_database.sql
```

### Mac/Linux
```bash
cd /ruta/del/proyecto/backend
psql -U postgres -d uninexo_db -f setup_database.sql
```

**Resultado esperado:**
```
CREATE TABLE
CREATE TABLE
... (más líneas)
CREATE INDEX
✓ Completado
```

---

## Paso 4: Verificar la Base de Datos

```sql
-- Conectarse a la base de datos
psql -U postgres -d uninexo_db

-- Dentro de psql, ver todas las tablas:
\dt

-- Deberías ver:
-- instituciones
-- usuarios
-- email_verificados
-- publicaciones
-- servicios_freelance
-- productos_marketplace
-- imagenes_publicacion
-- conversaciones
-- mensajes
-- calificaciones
-- publicaciones_guardadas
-- log_auditoria
```

---

## Paso 5: Actualizar Variables de Entorno

En la carpeta `backend`, edita el archivo `.env`:

```env
# Base de datos
DB_HOST=localhost
DB_PORT=5432
DB_NAME=uninexo_db
DB_USER=postgres
DB_PASSWORD=postgres        # ← La contraseña que elegiste

# JWT
JWT_SECRET=uninexo_super_secret_key_2026
JWT_EXPIRE=7d

# Puerto del servidor
PORT=5000

# CORS
CORS_ORIGIN=http://localhost:5173

# Entorno
NODE_ENV=development
```

---

## Paso 6: Iniciar el Backend

```bash
cd backend

# Primera vez: Ejecutar seed con datos de prueba
npm run seed

# Luego: Iniciar servidor
npm run dev
```

**Resultado esperado:**
```
✓ Database synchronized
✓ Server running on http://localhost:5000
✓ CORS enabled for http://localhost:5173
```

---

## 🔧 Solución Rápida de Problemas

### Error: "FATAL: Ident authentication failed"
**Causa**: PostgreSQL no está corriendo  
**Solución**: Asegúrate que el servicio esté iniciado
```powershell
# Windows
net start postgresql-x64-16

# Mac
brew services start postgresql@16

# Linux
sudo systemctl start postgresql
```

### Error: "password authentication failed"
**Causa**: Contraseña incorrecta  
**Solución**: Verifica la contraseña en `.env`
```bash
# Resetear contraseña de postgres:
psql -U postgres
ALTER USER postgres PASSWORD 'nueva_contraseña';
\q
```

### Error: "database uninexo_db does not exist"
**Causa**: La base de datos no fue creada  
**Solución**: Ejecutar nuevamente:
```bash
& "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres -c "CREATE DATABASE uninexo_db;"
```

### Puerto 5432 ya está en uso
**Solución**: Cambia el puerto en `.env`:
```env
DB_PORT=5433
```

---

## ✅ Verificación Final

Una vez todo esté listo, verifica que funciona:

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
npm run dev

# Terminal 3: Verificar base de datos
psql -U postgres -d uninexo_db -c "SELECT COUNT(*) FROM instituciones;"
```

Deberías ver:
```
 count
-------
     3
```

---

## 📚 Referencias

- PostgreSQL Docs: https://www.postgresql.org/docs/
- psql Manual: https://www.postgresql.org/docs/current/app-psql.html
- Sequelize Docs: https://sequelize.org/

---

## 🆘 Si algo no funciona

1. Verifica que PostgreSQL esté corriendo:
   ```powershell
   Get-Service | Where-Object {$_.DisplayName -like "*postgres*"}
   ```

2. Verifica la conexión:
   ```powershell
   telnet localhost 5432
   ```

3. Revisa los logs de PostgreSQL en:
   - Windows: `C:\Program Files\PostgreSQL\16\data\log\`

4. Contacta con soporte o revisa los documentos incluidos en el proyecto.

