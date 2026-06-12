const { User, Publicacion, ServicioFreelance, ProductoMarketplace, Calificacion, ImagenPublicacion } = require('../models');

const getUserById = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password_hash'] },
      include: [
        { association: 'institucion', attributes: ['id', 'nombre'] },
      ],
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
};

const getUserPublications = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const publications = await Publicacion.findAll({
      where: { usuario_id: userId },
      include: [
        { model: ServicioFreelance, as: 'servicio' },
        { model: ProductoMarketplace, as: 'producto' },
        { model: ImagenPublicacion, as: 'imagenes' },
      ],
      order: [['fecha_publicacion', 'DESC']],
    });

    res.json({ publications });
  } catch (error) {
    next(error);
  }
};

const getUserActivity = async (req, res, next) => {
  try {
    const userId = req.params.id;

    const [lastPublication, lastReview] = await Promise.all([
      Publicacion.findOne({
        where: { usuario_id: userId },
        include: [
          { model: ServicioFreelance, as: 'servicio' },
          { model: ProductoMarketplace, as: 'producto' },
          { model: ImagenPublicacion, as: 'imagenes' },
        ],
        order: [['fecha_publicacion', 'DESC']],
      }),
      Calificacion.findOne({
        where: { vendedor_id: userId },
        include: [
          { model: User, as: 'evaluador', attributes: ['id', 'nombre', 'carrera', 'foto_perfil'] },
          {
            model: Publicacion,
            as: 'publicacion',
            include: [
              { model: ServicioFreelance, as: 'servicio' },
              { model: ProductoMarketplace, as: 'producto' },
              { model: ImagenPublicacion, as: 'imagenes' },
            ],
          },
        ],
        order: [['fecha_evaluacion', 'DESC']],
      }),
    ]);

    res.json({
      lastPublication,
      lastReview,
    });
  } catch (error) {
    next(error);
  }
};

const getUserReviews = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const reviews = await Calificacion.findAll({
      where: { vendedor_id: userId },
      include: [{ model: User, as: 'evaluador', attributes: ['id', 'nombre', 'carrera'] }],
      order: [['fecha_evaluacion', 'DESC']],
    });

    res.json({ reviews });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserById,
  getUserPublications,
  getUserReviews,
  getUserActivity,
};
