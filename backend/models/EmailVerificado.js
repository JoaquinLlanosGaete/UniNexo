const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EmailVerificado = sequelize.define('EmailVerificado', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  usuario_id: {
    type: DataTypes.INTEGER,
    unique: true,
    allowNull: false,
    references: {
      model: 'usuarios',
      key: 'id',
    },
  },
  token_verificacion: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  verificado: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  fecha_emision: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  fecha_expiracion: {
    type: DataTypes.DATE,
    allowNull: false,
  },
}, {
  tableName: 'email_verificados',
  timestamps: false,
});

module.exports = EmailVerificado;

