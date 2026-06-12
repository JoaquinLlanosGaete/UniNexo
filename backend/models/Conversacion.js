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
  estado: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'activa',
  },
  fecha_creacion: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  cerrada_en: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  tableName: 'conversaciones',
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ['publicacion_id', 'comprador_id', 'vendedor_id'],
    },
  ],
});

module.exports = Conversacion;
