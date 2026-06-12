const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Calificacion = sequelize.define('Calificacion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  evaluador_id: {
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
  publicacion_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'publicaciones',
      key: 'id',
    },
  },
  estrellas: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5,
    },
  },
  comentario: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  fecha_evaluacion: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'calificaciones',
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ['evaluador_id', 'vendedor_id', 'publicacion_id'],
    },
  ],
  validate: {
    evaluatorCannotBeSeller() {
      if (this.evaluador_id === this.vendedor_id) {
        throw new Error('evaluador_id no puede ser igual a vendedor_id');
      }
    },
  },
});

module.exports = Calificacion;
