const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Conversacion = sequelize.define('Conversacion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  publicacion_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'publicaciones',
      key: 'id',
    },
  },
  comprador_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'usuarios',
      key: 'id',
    },
  },
  vendedor_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'usuarios',
      key: 'id',
    },
  },
  fecha_creacion: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'conversaciones',
  timestamps: false,
});

module.exports = Conversacion;

