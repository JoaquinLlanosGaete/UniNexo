const { PublicacionGuardada, Publicacion, ServicioFreelance, ProductoMarketplace, User, ImagenPublicacion } = require('../models');

const savePublication = async (req, res, next) => {
  try {
    const usuario_id = req.user.id;
    const { publicacionId } = req.body;

    if (!publicacionId) return res.status(400).json({ message: 'publicacionId required' });

    const pub = await Publicacion.findByPk(publicacionId);
    if (!pub) return res.status(404).json({ message: 'Publication not found' });

    await PublicacionGuardada.findOrCreate({
      where: { usuario_id, publicacion_id: publicacionId },
      defaults: { fecha_guardado: new Date() },
    });

    res.json({ message: 'Saved' });
  } catch (error) {
    next(error);
  }
};

const listSaved = async (req, res, next) => {
  try {
    const usuario_id = req.user.id;
    const list = await PublicacionGuardada.findAll({
      where: { usuario_id },
      include: [
        {
          model: Publicacion,
          as: 'publicacion',
          include: [
            {
              model: ServicioFreelance,
              as: 'servicio',
            },
            {
              model: ProductoMarketplace,
              as: 'producto',
            },
            {
              model: User,
              as: 'autor',
              attributes: ['id', 'nombre', 'carrera', 'pais', 'rating_avg'],
            },
            {
              model: ImagenPublicacion,
              as: 'imagenes',
            },
          ],
        },
      ],
    });
    res.json({ saved: list });
  } catch (error) {
    next(error);
  }
};

const removeSaved = async (req, res, next) => {
  try {
    const usuario_id = req.user.id;
    const { publicacionId } = req.params;

    await PublicacionGuardada.destroy({ where: { usuario_id, publicacion_id: publicacionId } });
    res.json({ message: 'Removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = { savePublication, listSaved, removeSaved };
