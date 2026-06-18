const {
  User,
  Publicacion,
  LogAuditoria,
  ReporteConversacion,
  Conversacion,
  Mensaje,
  ImagenPublicacion,
  ServicioFreelance,
  ProductoMarketplace,
} = require('../models');

const logAction = async (usuarioId, accion, detalles) => {
  await LogAuditoria.create({
    usuario_id: usuarioId,
    accion,
    detalles: typeof detalles === 'string' ? detalles : JSON.stringify(detalles),
  });
};

const getUsers = async (req, res, next) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password_hash'] },
      order: [['fecha_registro', 'DESC']],
    });

    res.json({ users });
  } catch (error) {
    next(error);
  }
};

const updateUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { estado_usuario } = req.body;

    if (!['activo', 'bloqueado', 'inactivo'].includes(estado_usuario)) {
      return res.status(400).json({ message: 'Invalid estado_usuario' });
    }

    const user = await User.findByPk(id, { attributes: { exclude: ['password_hash'] } });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await user.update({ estado_usuario });

    if (estado_usuario === 'bloqueado') {
      await Publicacion.update(
          {
            estado: 'inactiva',
            es_destacada: false,
            destacada_hasta: null,
          },
          {
            where: {
              usuario_id: user.id,
              estado: 'activa',
            },
          }
      );
    }

    await logAction(req.user.id, 'admin_update_user_status', { target_user_id: user.id, estado_usuario });

    res.json({ message: 'User status updated', user });
  } catch (error) {
    next(error);
  }
};

// MODIFICADO: Editar perfil COMPLETO de usuario
const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { nombre, email, rol, carrera, pais, bio, fecha_nacimiento, foto_perfil, foto_portada } = req.body;

    const user = await User.findByPk(id, { attributes: { exclude: ['password_hash'] } });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await user.update({
      nombre,
      email,
      rol,
      carrera,
      pais,
      bio,
      fecha_nacimiento: fecha_nacimiento || null,
      foto_perfil,
      foto_portada
    });

    await logAction(req.user.id, 'admin_update_user_profile', { target_user_id: user.id, updates: req.body });

    res.json({ message: 'User updated successfully', user });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await user.destroy();
    await logAction(req.user.id, 'admin_delete_user', { target_user_id: id });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const getPublications = async (req, res, next) => {
  try {
    const publications = await Publicacion.findAll({
      include: [
        { association: 'autor', attributes: ['id', 'nombre', 'email', 'estado_usuario', 'rol'] },
        { association: 'imagenes' },
        { association: 'servicio' },
        { association: 'producto' },
      ],
      order: [['fecha_publicacion', 'DESC']],
    });

    res.json({ publications });
  } catch (error) {
    next(error);
  }
};

const deletePublication = async (req, res, next) => {
  try {
    const { id } = req.params;

    const publication = await Publicacion.findByPk(id);
    if (!publication) {
      return res.status(404).json({ message: 'Publication not found' });
    }

    await publication.destroy();
    await logAction(req.user.id, 'admin_delete_publication', { publication_id: id });

    res.json({ message: 'Publication deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const getReports = async (req, res, next) => {
  try {
    const reports = await ReporteConversacion.findAll({
      include: [
        { model: User, as: 'reportante', attributes: ['id', 'nombre', 'email'] },
        {
          model: Conversacion,
          as: 'conversacion',
          include: [
            {
              association: 'publicacion',
              include: [
                { model: ImagenPublicacion, as: 'imagenes' },
                { model: ServicioFreelance, as: 'servicio' },
                { model: ProductoMarketplace, as: 'producto' },
                { model: User, as: 'autor', attributes: ['id', 'nombre'] },
              ],
            },
            { model: User, as: 'comprador', attributes: ['id', 'nombre'] },
            { model: User, as: 'vendedor', attributes: ['id', 'nombre'] },
            {
              model: Mensaje,
              as: 'mensajes',
              limit: 1,
              order: [['fecha_envio', 'DESC']],
              include: [{ model: User, as: 'emisor', attributes: ['id', 'nombre'] }],
            },
          ],
        },
      ],
      order: [['fecha_reporte', 'DESC']],
    });

    res.json({ reports });
  } catch (error) {
    next(error);
  }
};

const getReportById = async (req, res, next) => {
  try {
    const report = await ReporteConversacion.findByPk(req.params.id, {
      include: [
        { model: User, as: 'reportante', attributes: ['id', 'nombre', 'email'] },
        {
          model: Conversacion,
          as: 'conversacion',
          include: [
            {
              association: 'publicacion',
              include: [
                { model: ImagenPublicacion, as: 'imagenes' },
                { model: ServicioFreelance, as: 'servicio' },
                { model: ProductoMarketplace, as: 'producto' },
                { model: User, as: 'autor', attributes: ['id', 'nombre', 'foto_perfil'] },
              ],
            },
            { model: User, as: 'comprador', attributes: ['id', 'nombre', 'foto_perfil'] },
            { model: User, as: 'vendedor', attributes: ['id', 'nombre', 'foto_perfil'] },
            {
              model: Mensaje,
              as: 'mensajes',
              include: [{ model: User, as: 'emisor', attributes: ['id', 'nombre', 'foto_perfil'] }],
              order: [['fecha_envio', 'ASC']],
            },
          ],
        },
      ],
    });

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    res.json({ report });
  } catch (error) {
    next(error);
  }
};

const updatePublicationStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    if (!['activa', 'inactiva'].includes(estado)) {
      return res.status(400).json({ message: 'Invalid publication state' });
    }

    const publication = await Publicacion.findByPk(id);
    if (!publication) {
      return res.status(404).json({ message: 'Publication not found' });
    }

    await publication.update({ estado });
    await logAction(req.user.id, 'admin_update_publication_status', { publication_id: publication.id, estado });

    res.json({ message: 'Publication status updated', publication });
  } catch (error) {
    next(error);
  }
};

const updatePublicationFeatured = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { es_destacada, destacada_hasta } = req.body;

    const publication = await Publicacion.findByPk(id);
    if (!publication) {
      return res.status(404).json({ message: 'Publication not found' });
    }

    await publication.update({
      es_destacada: !!es_destacada,
      destacada_hasta: destacada_hasta || null,
    });

    await logAction(req.user.id, 'admin_update_publication_featured', {
      publication_id: publication.id,
      es_destacada: !!es_destacada,
      destacada_hasta: destacada_hasta || null,
    });

    res.json({ message: 'Publication featured updated', publication });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  updateUserStatus,
  updateUser,
  deleteUser,
  getPublications,
  deletePublication,
  getReports,
  getReportById,
  updatePublicationStatus,
  updatePublicationFeatured,
};