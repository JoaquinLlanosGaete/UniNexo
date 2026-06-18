const { Publicacion, ServicioFreelance, User, ImagenPublicacion } = require('../models');
const { Op } = require('sequelize');

const formatService = (row) => ({
  id: row.publicacion_id,
  titulo: row.titulo,
  materia: row.materia,
  precio_hora: row.precio_hora,
  disponibilidad_horaria: row.disponibilidad_horaria,
  url_portada: row.url_portada || row.publicacion?.imagenes?.find((img) => img.es_principal)?.url_imagen || null,
  descripcion: row.descripcion,
  es_destacada: row.publicacion?.es_destacada || false,
  destacada_hasta: row.publicacion?.destacada_hasta || null,
  publicacion: row.publicacion,
});

const featuredOrder = [
  ['publicacion', 'es_destacada', 'DESC'],
  ['publicacion', 'fecha_publicacion', 'DESC'],
];

const createService = async (req, res, next) => {
  try {
    const { titulo, materia, precio_hora, disponibilidad_horaria, descripcion, url_portada, es_destacada, destacada_hasta, imagenes } = req.body;

    if (!titulo || precio_hora == null || !disponibilidad_horaria || !descripcion) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const publicacion = await Publicacion.create({
      usuario_id: req.user.id,
      tipo: 'freelance',
      es_destacada: !!es_destacada,
      destacada_hasta: destacada_hasta || null,
    });

    await ServicioFreelance.create({
      publicacion_id: publicacion.id,
      titulo,
      materia: materia || null,
      precio_hora,
      disponibilidad_horaria,
      url_portada: url_portada || null,
      descripcion,
    });

    if (Array.isArray(imagenes) && imagenes.length > 0) {
      const rows = imagenes.slice(0, 6).map((item, index) => ({
        publicacion_id: publicacion.id,
        url_imagen: typeof item === 'string' ? item : item.url_imagen,
        es_principal: typeof item === 'string' ? index === 0 : item.es_principal ?? index === 0,
      }));
      if (!rows.some((row) => row.es_principal)) rows[0].es_principal = true;
      await ImagenPublicacion.bulkCreate(rows);
    }

    const fullService = await ServicioFreelance.findOne({
      where: { publicacion_id: publicacion.id },
      include: [{
        model: Publicacion,
        as: 'publicacion',
        include: [
          { model: User, as: 'autor', attributes: { exclude: ['password_hash'] } },
          { model: ImagenPublicacion, as: 'imagenes' },
        ],
      }],
    });

    res.status(201).json({
      message: 'Service created successfully',
      service: formatService(fullService),
    });
  } catch (error) {
    next(error);
  }
};

const getServices = async (req, res, next) => {
  try {
    const { materia, titulo, minPrice, maxPrice, search, ratingMin, carrera, sort = 'recent', page = 1, limit = 12 } = req.query;
    const offset = (page - 1) * limit;
    const where = {};

    // MODIFICADO: Capacidad de filtrar por múltiples materias, tipos y carreras (Separados por coma)
    if (materia) {
      const items = materia.split(',').filter(Boolean);
      where.materia = { [Op.or]: items.map(i => ({ [Op.iLike]: `%${i.trim()}%` })) };
    }
    if (titulo) {
      const items = titulo.split(',').filter(Boolean);
      where.titulo = { [Op.or]: items.map(i => ({ [Op.iLike]: `%${i.trim()}%` })) };
    }
    if (minPrice || maxPrice) {
      where.precio_hora = {};
      if (minPrice) where.precio_hora[Op.gte] = minPrice;
      if (maxPrice) where.precio_hora[Op.lte] = maxPrice;
    }
    if (search) {
      where[Op.or] = [
        { titulo: { [Op.iLike]: `%${search}%` } },
        { descripcion: { [Op.iLike]: `%${search}%` } },
        { materia: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const autorWhere = {};
    if (carrera) {
      const items = carrera.split(',').filter(Boolean);
      autorWhere.carrera = { [Op.or]: items.map(i => ({ [Op.iLike]: `%${i.trim()}%` })) };
    }
    if (ratingMin) autorWhere.rating_avg = { [Op.gte]: ratingMin };

    const order = [];

    if (sort === 'price_asc') {
      order.push(['precio_hora', 'ASC']);
    } else if (sort === 'price_desc') {
      order.push(['precio_hora', 'DESC']);
    } else if (sort === 'rating_desc') {
      order.push([{ model: Publicacion, as: 'publicacion' }, { model: User, as: 'autor' }, 'rating_avg', 'DESC']);
      order.push([{ model: Publicacion, as: 'publicacion' }, 'fecha_publicacion', 'DESC']);
    } else {
      order.push(...featuredOrder);
      order.push([{ model: Publicacion, as: 'publicacion' }, 'fecha_publicacion', 'DESC']);
    }

    const { count, rows } = await ServicioFreelance.findAndCountAll({
      where,
      include: [
        {
          model: Publicacion,
          as: 'publicacion',
          required: true,
          where: { estado: 'activa' },
          include: [
            {
              model: User,
              as: 'autor',
              where: Object.keys(autorWhere).length ? autorWhere : undefined,
              attributes: ['id', 'nombre', 'carrera', 'pais', 'rating_avg', 'foto_perfil'],
            },
            {
              model: ImagenPublicacion,
              as: 'imagenes',
            },
          ],
        },
      ],
      limit: parseInt(limit),
      offset,
      order,
      subQuery: false,
      distinct: true,
    });

    const services = rows.map((row) => formatService(row));

    res.json({
      services,
      pagination: {
        total: count,
        pages: Math.ceil(count / limit),
        currentPage: parseInt(page),
      },
    });
  } catch (error) {
    next(error);
  }
};

const getServiceById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const service = await ServicioFreelance.findOne({
      where: { publicacion_id: id },
      include: [
        {
          model: Publicacion,
          as: 'publicacion',
          where: { estado: 'activa' },
          include: [
            {
              model: User,
              as: 'autor',
              attributes: ['id', 'nombre', 'carrera', 'pais', 'rating_avg', 'foto_perfil'],
            },
            {
              model: ImagenPublicacion,
              as: 'imagenes',
            },
          ],
        },
      ],
    });

    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    res.json({
      service: formatService(service),
    });
  } catch (error) {
    next(error);
  }
};

const updateService = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { titulo, materia, precio_hora, disponibilidad_horaria, descripcion, url_portada, es_destacada, destacada_hasta, imagenes } = req.body;

    const service = await ServicioFreelance.findOne({
      where: { publicacion_id: id },
      include: [{ model: Publicacion, as: 'publicacion' }],
    });

    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    if (service.publicacion.usuario_id !== req.user.id && req.user.rol !== 'admin') {
      return res.status(403).json({ message: 'You do not have permission to edit this service' });
    }

    await service.update({
      titulo: titulo || service.titulo,
      materia: materia !== undefined ? materia : service.materia,
      precio_hora: precio_hora != null ? precio_hora : service.precio_hora,
      disponibilidad_horaria: disponibilidad_horaria || service.disponibilidad_horaria,
      url_portada: url_portada !== undefined ? url_portada : service.url_portada,
      descripcion: descripcion || service.descripcion,
    });

    await service.publicacion.update({
      es_destacada: typeof es_destacada === 'boolean' ? es_destacada : service.publicacion.es_destacada,
      destacada_hasta: destacada_hasta !== undefined ? destacada_hasta : service.publicacion.destacada_hasta,
    });

    if (Array.isArray(imagenes)) {
      await ImagenPublicacion.destroy({
        where: { publicacion_id: id }
      });

      if (imagenes.length > 0) {
        const nuevasImagenes = imagenes.map((url, index) => ({
          publicacion_id: id,
          url_imagen: typeof url === 'string' ? url : url.url_imagen,
          es_principal: index === 0
        }));
        await ImagenPublicacion.bulkCreate(nuevasImagenes);
      }
    }

    res.json({
      message: 'Service updated successfully',
      service: formatService(await ServicioFreelance.findOne({
        where: { publicacion_id: id },
        include: [{
          model: Publicacion,
          as: 'publicacion',
          include: [
            { model: User, as: 'autor', attributes: { exclude: ['password_hash'] } },
            { model: ImagenPublicacion, as: 'imagenes' },
          ],
        }],
      })),
    });
  } catch (error) {
    next(error);
  }
};

const deleteService = async (req, res, next) => {
  try {
    const { id } = req.params;

    const publicacion = await Publicacion.findOne({ where: { id, tipo: 'freelance' } });

    if (!publicacion) {
      return res.status(404).json({ message: 'Service not found' });
    }

    if (publicacion.usuario_id !== req.user.id && req.user.rol !== 'admin') {
      return res.status(403).json({ message: 'Not owned by user' });
    }

    await publicacion.update({ estado: 'inactiva' });
    res.json({ message: 'Service deleted successfully', deleted: true });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService,
};