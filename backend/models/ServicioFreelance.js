const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ServicioFreelance = sequelize.define('ServicioFreelance', {
  publicacion_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: {
      model: 'publicaciones',
      key: 'id',
    },
  },
  titulo: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  materia: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  precio_hora: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 0,
    },
  },
  disponibilidad_horaria: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  url_portada: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
}, {
  tableName: 'servicios_freelance',
  timestamps: false,
});

module.exports = ServicioFreelance;
