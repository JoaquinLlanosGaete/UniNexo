const jwt = require('jsonwebtoken');
const { Usuario } = require('../models');

// Generar JWT
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      nombre: user.nombre,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

// Registro
const register = async (req, res, next) => {
  try {
    const { email, password, nombre, carrera, institucion_id } = req.body;

    if (!email || !password || !nombre || !carrera) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Verificar si el usuario ya existe
    const existingUser = await Usuario.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already in use' });
    }

    // Crear usuario
    const user = await Usuario.create({
      email,
      password_hash: password,
      nombre,
      carrera,
      institucion_id,
    });

    const token = generateToken(user);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

// Login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await Usuario.findOne({ where: { email } });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user);

    res.json({
      message: 'Login successful',
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

// Obtener perfil actual
const getProfile = async (req, res, next) => {
  try {
    const user = await Usuario.findByPk(req.user.id, {
      attributes: { exclude: ['password_hash'] },
      include: [{ association: 'institucion', attributes: ['id', 'nombre'] }],
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getProfile,
};

