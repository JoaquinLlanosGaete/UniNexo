# Documentación API - UNINEXO Backend

## Base URL
```
http://localhost:5000/api
```

## Autenticación

La mayoría de los endpoints requieren autenticación JWT. El token debe enviarse en el header:

```
Authorization: Bearer <token>
```

---

## 🔐 Endpoints de Autenticación

### 1. Registrar Usuario
**POST** `/auth/register`

**Body**:
```json
{
  "email": "usuario@example.com",
  "password": "password123",
  "passwordConfirm": "password123",
  "firstName": "Juan",
  "lastName": "Pérez",
  "role": "student",
  "university": "PUCV",
  "carrera": "Ingeniería Civil"
}
```

**Response**: 
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGc...",
  "user": {
    "id": "uuid",
    "email": "usuario@example.com",
    "firstName": "Juan",
    "lastName": "Pérez",
    "role": "student",
    "rating": 0,
    "verified": false,
    "active": true,
    "createdAt": "2026-06-10T...",
    "updatedAt": "2026-06-10T..."
  }
}
```

### 2. Login
**POST** `/auth/login`

**Body**:
```json
{
  "email": "usuario@example.com",
  "password": "password123"
}
```

**Response**: 
```json
{
  "message": "Login successful",
  "token": "eyJhbGc...",
  "user": { /* usuario */ }
}
```

### 3. Obtener Perfil Actual
**GET** `/auth/profile`

**Headers**: `Authorization: Bearer <token>`

**Response**:
```json
{
  "id": "uuid",
  "email": "usuario@example.com",
  "firstName": "Juan",
  "lastName": "Pérez",
  "role": "student",
  "university": "PUCV",
  "carrera": "Ingeniería Civil",
  "bio": null,
  "rating": 0,
  "totalReviews": 0,
  "verified": false,
  "active": true,
  "createdAt": "2026-06-10T...",
  "updatedAt": "2026-06-10T..."
}
```

---

## 📚 Endpoints de Servicios (Tutoría)

### 1. Listar Servicios
**GET** `/services`

**Query Parameters**:
- `page` (integer, default: 1) - Número de página
- `limit` (integer, default: 12) - Resultados por página
- `subject` (string) - Filtrar por materia (ej: Calculo)
- `category` (string) - Categoría (tutoring, exam-prep, homework-help, essay-review, other)
- `minPrice` (number) - Precio mínimo
- `maxPrice` (number) - Precio máximo
- `search` (string) - Búsqueda en título y descripción

**Ejemplo**:
```
GET /services?subject=Calculo&minPrice=10000&maxPrice=20000&page=1&limit=12
```

**Response**:
```json
{
  "services": [
    {
      "id": "uuid",
      "tutorId": "uuid",
      "title": "Tutoría de Cálculo I y II",
      "description": "Clases y ejercicios guiados",
      "subject": "Calculo",
      "price": "15000.00",
      "priceUnit": "hour",
      "category": "tutoring",
      "rating": 4.9,
      "totalReviews": 25,
      "active": true,
      "createdAt": "2026-06-10T...",
      "tutor": {
        "id": "uuid",
        "firstName": "María",
        "lastName": "González",
        "rating": 4.9,
        "verified": true,
        "carrera": "Ingeniería Civil Informática"
      }
    }
  ],
  "pagination": {
    "total": 50,
    "pages": 5,
    "currentPage": 1
  }
}
```

### 2. Obtener Detalles del Servicio
**GET** `/services/:id`

**Response**:
```json
{
  "id": "uuid",
  "tutorId": "uuid",
  "title": "Tutoría de Cálculo I y II",
  "description": "Clases y ejercicios guiados para entender y aprobar tus ramos",
  "subject": "Calculo",
  "price": "15000.00",
  "priceUnit": "hour",
  "category": "tutoring",
  "rating": 4.9,
  "totalReviews": 25,
  "active": true,
  "tutor": {
    "id": "uuid",
    "firstName": "María",
    "lastName": "González",
    "rating": 4.9,
    "verified": true,
    "bio": "Especialista en Cálculo y Programación con 5 años de experiencia",
    "carrera": "Ingeniería Civil Informática",
    "university": "PUCV"
  },
  "reviews": [
    {
      "id": "uuid",
      "rating": 5,
      "comment": "Excelente tutor, muy dedicado",
      "reviewer": {
        "firstName": "Juan",
        "lastName": "Pérez"
      },
      "createdAt": "2026-06-09T..."
    }
  ],
  "createdAt": "2026-06-10T...",
  "updatedAt": "2026-06-10T..."
}
```

### 3. Crear Servicio
**POST** `/services`

**Headers**: 
- `Authorization: Bearer <token>`
- `Content-Type: application/json`

**Body**:
```json
{
  "title": "Tutoría de Cálculo I",
  "description": "Ayuda en Cálculo I con ejercicios prácticos",
  "subject": "Calculo",
  "price": 15000,
  "priceUnit": "hour",
  "category": "tutoring"
}
```

**Response**: HTTP 201 Created
```json
{
  "message": "Service created successfully",
  "service": { /* servicio creado */ }
}
```

### 4. Actualizar Servicio
**PUT** `/services/:id`

**Headers**: `Authorization: Bearer <token>`

**Body**: Los campos a actualizar (iguales a crear)

**Response**:
```json
{
  "message": "Service updated successfully",
  "service": { /* servicio actualizado */ }
}
```

### 5. Eliminar Servicio
**DELETE** `/services/:id`

**Headers**: `Authorization: Bearer <token>`

**Response**:
```json
{
  "message": "Service deleted successfully"
}
```

---

## 🛍️ Endpoints de Productos

### 1. Listar Productos
**GET** `/products`

**Query Parameters**:
- `page` (integer, default: 1)
- `limit` (integer, default: 12)
- `category` (string) - books, notes, calculators, electronics, lab-materials, instruments, clothing, other
- `subject` (string) - Materia
- `condition` (string) - new, like-new, good, fair
- `minPrice` (number)
- `maxPrice` (number)
- `search` (string)
- `sort` (string) - recent (default), price-low, price-high, rating

**Ejemplo**:
```
GET /products?category=books&sort=price-low&page=1
```

**Response**:
```json
{
  "products": [
    {
      "id": "uuid",
      "sellerId": "uuid",
      "title": "Libro Cálculo I",
      "description": "Libro de texto usado pero en buen estado",
      "category": "books",
      "subject": "Calculo",
      "price": "22000.00",
      "condition": "good",
      "images": ["url1", "url2"],
      "rating": 4.6,
      "totalReviews": 12,
      "available": true,
      "seller": {
        "id": "uuid",
        "firstName": "Ana",
        "lastName": "Pérez",
        "rating": 4.5,
        "verified": true
      },
      "createdAt": "2026-06-10T...",
      "updatedAt": "2026-06-10T..."
    }
  ],
  "pagination": {
    "total": 45,
    "pages": 4,
    "currentPage": 1
  }
}
```

### 2. Obtener Detalles del Producto
**GET** `/products/:id`

**Response**: Producto con información completa del vendedor y reseñas

### 3. Crear Producto
**POST** `/products`

**Headers**: `Authorization: Bearer <token>`

**Body**:
```json
{
  "title": "Calculadora TI-84",
  "description": "Calculadora gráfica en excelente estado",
  "category": "calculators",
  "subject": "Matematicas",
  "price": 35000,
  "condition": "like-new",
  "images": ["image-url-1", "image-url-2"]
}
```

**Response**: HTTP 201 Created

### 4. Actualizar Producto
**PUT** `/products/:id`

**Headers**: `Authorization: Bearer <token>`

**Body**: Los campos a actualizar

### 5. Eliminar Producto
**DELETE** `/products/:id`

**Headers**: `Authorization: Bearer <token>`

---

## Códigos de Error

| Código | Mensaje | Descripción |
|--------|---------|-------------|
| 200 | OK | Solicitud exitosa |
| 201 | Created | Recurso creado exitosamente |
| 400 | Bad Request | Solicitud inválida (falta datos, validación, etc.) |
| 401 | Unauthorized | Token inválido o no proporcionado |
| 403 | Forbidden | No autorizado para realizar esta acción |
| 404 | Not Found | Recurso no encontrado |
| 500 | Internal Server Error | Error interno del servidor |

## Errores Comunes

### Token Inválido
```json
{
  "message": "Invalid or expired token"
}
```

### Usuario No Autorizado
```json
{
  "message": "You can only edit your own services"
}
```

### Validación Fallida
```json
{
  "message": "Validation error",
  "errors": [
    {
      "field": "email",
      "message": "Email already in use"
    }
  ]
}
```

---

## Testing con cURL

### Ejemplo completo: Crear un servicio

1. **Registrarse**:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "tutor@example.com",
    "password": "password123",
    "passwordConfirm": "password123",
    "firstName": "María",
    "lastName": "González",
    "role": "tutor",
    "university": "PUCV",
    "carrera": "Ingeniería Civil Informática"
  }'
```

2. **Copiar el token** de la respuesta

3. **Crear un servicio**:
```bash
curl -X POST http://localhost:5000/api/services \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_TOKEN_AQUI" \
  -d '{
    "title": "Tutoría de Cálculo",
    "description": "Ayuda en Cálculo I y II",
    "subject": "Calculo",
    "price": 15000,
    "priceUnit": "hour",
    "category": "tutoring"
  }'
```

---

## Próximas Características

- Endpoints de Órdenes/Compras
- Endpoints de Reseñas y Ratings
- Endpoints de Chat/Mensajería
- Sistema de Pagos
- Upload de Archivos/Imágenes
- Reportes de Usuarios
- Notificaciones

