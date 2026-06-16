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

    if (!titulo || !materia || precio_hora == null || !disponibilidad_horaria || !descripcion) {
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
      materia,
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
    const { materia, minPrice, maxPrice, search, ratingMin, carrera, sort = 'recent', page = 1, limit = 12 } = req.query;
    const offset = (page - 1) * limit;
    const where = {};

    if (materia) where.materia = { [Op.iLike]: `%${materia}%` };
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
    if (carrera) autorWhere.carrera = { [Op.iLike]: `%${carrera}%` };
    if (ratingMin) autorWhere.rating_avg = { [Op.gte]: ratingMin };

    const order = [];

    // Lógica priorizando la selección del usuario
    if (sort === 'price_asc') {
      order.push(['precio_hora', 'ASC']);
    } else if (sort === 'price_desc') {
      order.push(['precio_hora', 'DESC']);
    } else if (sort === 'rating_desc') {
      order.push([{ model: Publicacion, as: 'publicacion' }, { model: User, as: 'autor' }, 'rating_avg', 'DESC']);
      order.push([{ model: Publicacion, as: 'publicacion' }, 'fecha_publicacion', 'DESC']);
    } else {
      // Orden por defecto: Destacados primero + Fecha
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
    const { titulo, materia, precio_hora, disponibilidad_horaria, descripcion, url_portada, es_destacada, destacada_hasta } = req.body;

    const service = await ServicioFreelance.findOne({
      where: { publicacion_id: id },
      include: [{ model: Publicacion, as: 'publicacion' }],
    });

    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    if (service.publicacion.usuario_id !== req.user.id) {
      return res.status(403).json({ message: 'You can only edit your own services' });
    }

    await service.update({
      titulo: titulo || service.titulo,
      materia: materia || service.materia,
      precio_hora: precio_hora != null ? precio_hora : service.precio_hora,
      disponibilidad_horaria: disponibilidad_horaria || service.disponibilidad_horaria,
      url_portada: url_portada !== undefined ? url_portada : service.url_portada,
      descripcion: descripcion || service.descripcion,
    });

    await service.publicacion.update({
      es_destacada: typeof es_destacada === 'boolean' ? es_destacada : service.publicacion.es_destacada,
      destacada_hasta: destacada_hasta !== undefined ? destacada_hasta : service.publicacion.destacada_hasta,
    });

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

    const publicacion = await Publicacion.findOne({ where: { id, usuario_id: req.user.id, tipo: 'freelance' } });

    if (!publicacion) {
      return res.status(404).json({ message: 'Service not found or not owned by user' });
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
