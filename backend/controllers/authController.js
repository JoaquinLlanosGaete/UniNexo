const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const { User, Institucion, EmailVerificado } = require('../models');

// Generar JWT
const generateToken = (user) => {
  return jwt.sign(
      {
        id: user.id,
        email: user.email,
        institucion_id: user.institucion_id,
        rol: user.rol || 'estudiante',
        estado_usuario: user.estado_usuario || 'activo',
      },
      process.env.JWT_SECRET || 'secret_key',
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

// Registro
const register = async (req, res, next) => {
  try {
    const { email, password, nombre, carrera, pais, fecha_nacimiento, institucion_id } = req.body;

    if (!email || !password || !nombre) {
      return res.status(400).json({ message: 'Campos faltantes' });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'El correo ya está en uso' });
    }

    const domain = email.split('@')[1]?.toLowerCase();
    if (!domain) {
      return res.status(400).json({ message: 'Email inválido' });
    }

    // Buscar institución
    const institucion = institucion_id
        ? await Institucion.findByPk(institucion_id)
        : await Institucion.findOne({
          where: {
            dominio_autorizado: {
              [Op.contains]: [domain]
            }
          }
        });

    if (!institucion) {
      return res.status(400).json({ message: 'El dominio del correo no está autorizado para registrar estudiantes' });
    }

    if (!institucion.dominio_autorizado.includes(domain)) {
      return res.status(400).json({ message: 'La institución seleccionada no coincide con el dominio del correo' });
    }

    // Crear usuario
    const user = await User.create({
      email,
      password,
      nombre,
      carrera,
      pais: pais || 'Chile',
      fecha_nacimiento: fecha_nacimiento || null, // Pasa directo como string
      institucion_id: institucion.id,
      rol: 'estudiante',
      estado_usuario: 'activo',
    });

    const verificationToken = crypto.randomBytes(24).toString('hex');
    await EmailVerificado.create({
      usuario_id: user.id,
      token_verificacion: verificationToken,
      fecha_expiracion: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    const token = generateToken(user);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: user.toJSON(),
      emailVerificationToken: verificationToken,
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
      return res.status(400).json({ message: 'Se requiere de correo electronico y contraseña' });
    }

    const user = await User.findOne({ where: { email }, include: [{ association: 'verificacion' }, { association: 'institucion' }] });

    if (!user) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    if (user.estado_usuario !== 'activo') {
      return res.status(403).json({ message: 'User account is not active' });
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const token = generateToken(user);

    res.json({
      message: 'Login Successfull',
      token,
      user: {
        ...user.toJSON(),
        emailVerified: !!user.verificacion?.verificado,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Obtener perfil actual
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password_hash', 'password'] },
      include: [
        { association: 'institucion', attributes: ['id', 'nombre'] },
        { association: 'verificacion', attributes: ['verificado', 'fecha_expiracion'] },
      ],
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const payload = user.toJSON();
    payload.emailVerified = !!user.verificacion?.verificado;
    delete payload.verificacion;

    // Aseguramos enviar solo los 10 primeros caracteres (YYYY-MM-DD)
    if (payload.fecha_nacimiento) {
      payload.fecha_nacimiento = String(payload.fecha_nacimiento).substring(0, 10);
    }

    res.json(payload);
  } catch (error) {
    next(error);
  }
};

// Actualizar perfil
const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password_hash', 'password'] },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const {
      nombre,
      carrera,
      pais,
      fecha_nacimiento,
      bio,
      foto_perfil,
      foto_portada,
    } = req.body;

    await user.update({
      nombre: nombre ?? user.nombre,
      carrera: carrera ?? user.carrera,
      pais: pais ?? user.pais,
      fecha_nacimiento: fecha_nacimiento ?? user.fecha_nacimiento,
      bio: bio ?? user.bio,
      foto_perfil: foto_perfil ?? user.foto_perfil,
      foto_portada: foto_portada ?? user.foto_portada,
    });

    const updated = await User.findByPk(user.id, {
      attributes: { exclude: ['password_hash', 'password'] },
      include: [
        { association: 'institucion', attributes: ['id', 'nombre'] },
        { association: 'verificacion', attributes: ['verificado', 'fecha_expiracion'] },
      ],
    });

    const payload = updated.toJSON();
    payload.emailVerified = !!updated.verificacion?.verificado;
    delete payload.verificacion;

    // Aseguramos enviar solo los 10 primeros caracteres (YYYY-MM-DD)
    if (payload.fecha_nacimiento) {
      payload.fecha_nacimiento = String(payload.fecha_nacimiento).substring(0, 10);
    }

    res.json({ message: 'Profile updated successfully', user: payload });
  } catch (error) {
    next(error);
  }
};

const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ message: 'Verification token required' });
    }

    const record = await EmailVerificado.findOne({ where: { token_verificacion: token } });
    if (!record || record.fecha_expiracion < new Date()) {
      return res.status(400).json({ message: 'Invalid or expired verification token' });
    }

    record.verificado = true;
    await record.save();

    res.json({ message: 'Email verified successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  verifyEmail,
};