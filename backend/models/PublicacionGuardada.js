const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PublicacionGuardada = sequelize.define('PublicacionGuardada', {
  usuario_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: {
      model: 'usuarios',
      key: 'id',
    },
  },
  publicacion_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: {
      model: 'publicaciones',
      key: 'id',
    },
  },
  fecha_guardado: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'publicaciones_guardadas',
  timestamps: false,
});

module.exports = PublicacionGuardada;

