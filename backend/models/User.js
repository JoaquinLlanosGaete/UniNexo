const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  institucion_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'instituciones',
      key: 'id',
    },
  },
  nombre: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING(150),
    unique: true,
    allowNull: false,
    validate: {
      isEmail: true,
    },
  },
  password_hash: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  password: {
    type: DataTypes.VIRTUAL,
  },
  carrera: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  pais: {
    type: DataTypes.STRING(50),
    allowNull: true,
    defaultValue: 'Chile',
  },
  fecha_nacimiento: {
    type: DataTypes.DATEONLY, // <-- CAMBIADO A DATEONLY
    allowNull: true,
  },
  rating_avg: {
    type: DataTypes.DECIMAL(2,1),
    defaultValue: 0.0,
  },
  fecha_registro: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  rol: {
    type: DataTypes.ENUM('estudiante', 'admin'),
    allowNull: false,
    defaultValue: 'estudiante',
  },
  estado_usuario: {
    type: DataTypes.ENUM('activo', 'bloqueado', 'inactivo'),
    allowNull: false,
    defaultValue: 'activo',
  },
  bio: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  foto_perfil: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  foto_portada: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'usuarios',
  timestamps: false,
  hooks: {
    beforeValidate: async (user) => {
      if (user.password) {
        const salt = await bcrypt.genSalt(10);
        user.password_hash = await bcrypt.hash(user.password, salt);
      }
    },
    beforeUpdate: async (user) => {
      if (user.password) {
        const salt = await bcrypt.genSalt(10);
        user.password_hash = await bcrypt.hash(user.password, salt);
      }
    }
  }
});

// ============================================================================
// SAFE METHOD ATTACHMENT
// ============================================================================
const attachInstanceMethods = (target) => {
  target.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password_hash);
  };

  target.toJSON = function () {
    const values = Object.assign({}, this.get ? this.get() : this);
    delete values.password_hash;
    return values;
  };
};

if (User.prototype) {
  attachInstanceMethods(User.prototype);
} else if (User.Instance && User.Instance.prototype) {
  attachInstanceMethods(User.Instance.prototype);
} else {
  attachInstanceMethods(User);
}

module.exports = User;