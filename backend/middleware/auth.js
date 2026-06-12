const jwt = require('jsonwebtoken');
const { User } = require('../models');

const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id, {
      attributes: ['id', 'email', 'rol', 'institucion_id', 'estado_usuario', 'nombre'],
    });

    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    if (user.estado_usuario !== 'activo') {
      return res.status(403).json({ message: 'User account is not active' });
    }

    req.user = {
      id: user.id,
      email: user.email,
      rol: user.rol,
      institucion_id: user.institucion_id,
      estado_usuario: user.estado_usuario,
      nombre: user.nombre,
    };

    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    if (!roles.includes(req.user.rol)) {
      return res.status(403).json({ message: 'Not authorized for this action' });
    }

    next();
  };
};

const requireAdmin = async (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const user = await User.findByPk(req.user.id, {
    attributes: ['id', 'rol', 'estado_usuario'],
  });

  if (!user) {
    return res.status(401).json({ message: 'User not found' });
  }

  if (user.estado_usuario !== 'activo') {
    return res.status(403).json({ message: 'User account is not active' });
  }

  if (user.rol !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  return next();
};

module.exports = {
  auth,
  authorize,
  requireAdmin,
};
