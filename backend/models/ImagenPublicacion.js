const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ImagenPublicacion = sequelize.define('ImagenPublicacion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  publicacion_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'publicaciones',
      key: 'id',
    },
  },
  url_imagen: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  es_principal: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
}, {
  tableName: 'imagenes_publicacion',
  timestamps: false,
});

module.exports = ImagenPublicacion;

