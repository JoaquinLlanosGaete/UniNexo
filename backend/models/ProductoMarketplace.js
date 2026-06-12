const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ProductoMarketplace = sequelize.define('ProductoMarketplace', {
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
  precio: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 0,
    },
  },
  estado_articulo: {
    type: DataTypes.ENUM('nuevo', 'usado', 'poco uso'),
    allowNull: false,
  },
  categoria: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  materia: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
}, {
  tableName: 'productos_marketplace',
  timestamps: false,
});

module.exports = ProductoMarketplace;
