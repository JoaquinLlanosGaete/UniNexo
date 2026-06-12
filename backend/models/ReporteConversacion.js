const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ReporteConversacion = sequelize.define('ReporteConversacion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  conversacion_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'conversaciones',
      key: 'id',
    },
  },
  reportante_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'usuarios',
      key: 'id',
    },
  },
  motivo: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  fecha_reporte: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  estado: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'pendiente',
  },
}, {
  tableName: 'reportes_conversacion',
  timestamps: false,
});

module.exports = ReporteConversacion;
