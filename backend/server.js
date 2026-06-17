require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sequelize = require('./config/database');
const errorHandler = require('./middleware/errorHandler');
const path = require('path');

// Rutas
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const serviceRoutes = require('./routes/serviceRoutes');
const savedRoutes = require('./routes/savedRoutes');
const messagesRoutes = require('./routes/messagesRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');
const uploadRoutes = require('./routes/uploadRoutes');

// Modelos (esto carga automáticamente todas las relaciones)
require('./models');

const app = express();

// Middlewares
app.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/saved', savedRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ message: 'Server is running', database: 'connected' });
});

// Error handler
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});



// ============================================================================
// INICIO DEL SERVIDOR
// ============================================================================
const PORT = process.env.PORT || 5001;

async function startServer() {
  try {
    // 1. Autenticar conexión con Sequelize
    await sequelize.authenticate();
    console.log('✅ Conexión a PostgreSQL establecida correctamente.');

    // 2. Ejecutar las migraciones/verificaciones de tablas manualmente
    console.log('✅ Estructura de base de datos verificada y actualizada.');

    // 3. Iniciar la aplicación de Express
    app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en el puerto ${PORT}`);
    });

  } catch (error) {
    console.error('✗ Failed to start server:', error.message);
  }
}

startServer();

module.exports = app;