const sequelize = require('../config/database');
const { Publicacion, ProductoMarketplace, User, ImagenPublicacion } = require('../models');
const { Op } = require('sequelize');

const buildFeaturedOrder = (sequelize) => [
  sequelize.literal(`CASE
    WHEN "publicacion"."es_destacada" = true
      AND ("publicacion"."destacada_hasta" IS NULL OR "publicacion"."destacada_hasta" > NOW())
    THEN 0 ELSE 1 END`),
  ['publicacion', 'fecha_publicacion', 'DESC'],
];

const normalizeImages = async (publicacionId, imagenes) => {
  if (!Array.isArray(imagenes) || imagenes.length === 0) {
    return;
  }

  const rows = imagenes.slice(0, 6).map((item, index) => {
    if (typeof item === 'string') {
      return { publicacion_id: publicacionId, url_imagen: item, es_principal: index === 0 };
    }

    return {
      publicacion_id: publicacionId,
      url_imagen: item.url_imagen,
      es_principal: item.es_principal ?? index === 0,
    };
  });

  if (rows.length && !rows.some((row) => row.es_principal)) {
    rows[0].es_principal = true;
  }

  await ImagenPublicacion.bulkCreate(rows);
};

const normalizeEstadoArticulo = (value) => {
  const normalized = String(value || '').trim().toLowerCase();

  if (['nuevo', 'nueva'].includes(normalized)) return 'nuevo';
  if (['usado', 'usada'].includes(normalized)) return 'usado';
  if (['poco uso', 'poco usado', 'como nuevo', 'seminuevo', 'semi nuevo'].includes(normalized)) return 'poco uso';

  return value;
};

const createProduct = async (req, res, next) => {
  try {
    const { titulo, descripcion, categoria, materia, precio, estado_articulo, imagenes, es_destacada, destacada_hasta } = req.body;
    const estadoArticuloNormalizado = normalizeEstadoArticulo(estado_articulo);

    if (!titulo || !descripcion || precio == null || !categoria || !estado_articulo) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const publicacion = await Publicacion.create({
      usuario_id: req.user.id,
      tipo: 'marketplace',
      es_destacada: !!es_destacada,
      destacada_hasta: destacada_hasta || null,
    });

    await ProductoMarketplace.create({
      publicacion_id: publicacion.id,
      titulo,
      precio,
      estado_articulo: estadoArticuloNormalizado,
      categoria,
      materia: materia || null,
      descripcion,
    });

    await normalizeImages(publicacion.id, imagenes);

    const fullProduct = await ProductoMarketplace.findOne({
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
      message: 'Product created successfully',
      product: formatProduct(fullProduct),
    });
  } catch (error) {
    next(error);
  }
};

const formatProduct = (row) => ({
  id: row.publicacion_id,
  titulo: row.titulo,
  precio: row.precio,
  estado_articulo: row.estado_articulo,
  categoria: row.categoria,
  materia: row.materia,
  descripcion: row.descripcion,
  es_destacada: row.publicacion?.es_destacada || false,
  destacada_hasta: row.publicacion?.destacada_hasta || null,
  imagen: row.publicacion?.imagenes?.find((img) => img.es_principal)?.url_imagen || row.publicacion?.imagenes?.[0]?.url_imagen || null,
  publicacion: row.publicacion,
});

const getProducts = async (req, res, next) => {
  try {
    const { categoria, estado_articulo, materia, minPrice, maxPrice, search, sort = 'recent', page = 1, limit = 12 } = req.query;
    const offset = (page - 1) * limit;
    const where = {};
    const publicacionWhere = { estado: 'activa' };

    if (categoria) where.categoria = { [Op.iLike]: `%${categoria}%` };
    if (estado_articulo) where.estado_articulo = estado_articulo;
    if (materia) where.materia = { [Op.iLike]: `%${materia}%` };
    if (minPrice || maxPrice) {
      where.precio = {};
      if (minPrice) where.precio[Op.gte] = minPrice;
      if (maxPrice) where.precio[Op.lte] = maxPrice;
    }
    if (search) {
      where[Op.or] = [
        { titulo: { [Op.iLike]: `%${search}%` } },
        { descripcion: { [Op.iLike]: `%${search}%` } },
        { categoria: { [Op.iLike]: `%${search}%` } },
        { materia: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const order = [];

    if (sort === 'price_asc') {
      order.push(['precio', 'ASC']);
    } else if (sort === 'price_desc') {
      order.push(['precio', 'DESC']);
    } else {
      const featuredOrder = buildFeaturedOrder(sequelize);
      order.push(...featuredOrder);
      order.push([{ model: Publicacion, as: 'publicacion' }, 'fecha_publicacion', 'DESC']);
    }

    const { count, rows } = await ProductoMarketplace.findAndCountAll({
      where,
      include: [
        {
          model: Publicacion,
          as: 'publicacion',
          required: true,
          where: publicacionWhere,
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
      limit: parseInt(limit),
      offset,
      order,
      subQuery: false,
      distinct: true,
    });

    const products = rows.map((row) => formatProduct(row));

    res.json({
      products,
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

const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await ProductoMarketplace.findOne({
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

    const productByPublication = product ? null : await Publicacion.findOne({
      where: { id },
      include: [
        {
          model: ProductoMarketplace,
          as: 'producto',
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
        },
      ],
    });

    const resolvedProduct = product || productByPublication?.producto || null;

    if (!resolvedProduct) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({
      product: formatProduct(resolvedProduct),
    });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { titulo, descripcion, categoria, materia, precio, estado_articulo, es_destacada, destacada_hasta, imagenes } = req.body;
    const estadoArticuloNormalizado = estado_articulo ? normalizeEstadoArticulo(estado_articulo) : undefined;

    const product = await ProductoMarketplace.findOne({
      where: { publicacion_id: id },
      include: [{ model: Publicacion, as: 'publicacion' }],
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.publicacion.usuario_id !== req.user.id && req.user.rol !== 'admin') {
      return res.status(403).json({ message: 'You do not have permission to edit this product' });
    }

    await product.update({
      titulo: titulo || product.titulo,
      descripcion: descripcion || product.descripcion,
      categoria: categoria || product.categoria,
      materia: materia !== undefined ? materia : product.materia,
      precio: precio != null ? precio : product.precio,
      estado_articulo: estadoArticuloNormalizado || product.estado_articulo,
    });

    await product.publicacion.update({
      es_destacada: typeof es_destacada === 'boolean' ? es_destacada : product.publicacion.es_destacada,
      destacada_hasta: destacada_hasta !== undefined ? destacada_hasta : product.publicacion.destacada_hasta,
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
      message: 'Product updated successfully',
      product: formatProduct(await ProductoMarketplace.findOne({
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

const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const publicacion = await Publicacion.findOne({ where: { id, tipo: 'marketplace' } });

    if (!publicacion) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (publicacion.usuario_id !== req.user.id && req.user.rol !== 'admin') {
      return res.status(403).json({ message: 'Not owned by user' });
    }

    await publicacion.update({ estado: 'inactiva' });
    res.json({ message: 'Product deleted successfully', deleted: true });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};