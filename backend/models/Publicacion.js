const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Publicacion = sequelize.define('Publicacion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  usuario_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'usuarios',
      key: 'id',
    },
  },
  tipo: {
    type: DataTypes.ENUM('freelance', 'marketplace'),
    allowNull: false,
  },
  fecha_publicacion: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  estado: {
    type: DataTypes.ENUM('activa', 'inactiva'),
    defaultValue: 'activa',
  },
  es_destacada: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  destacada_hasta: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  tableName: 'publicaciones',
  timestamps: false,
});

module.exports = Publicacion;
