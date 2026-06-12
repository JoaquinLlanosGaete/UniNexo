const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Institucion = sequelize.define('Institucion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nombre: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  dominio_autorizado: {
    type: DataTypes.ARRAY(DataTypes.STRING), // <-- Cambiado a ARRAY
    allowNull: false,
  },
}, {
  tableName: 'instituciones',
  timestamps: false,
});

module.exports = Institucion;

