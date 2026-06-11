const { Product, User, Review } = require('../models');
const { Op } = require('sequelize');

// Crear un producto
const createProduct = async (req, res, next) => {
  try {
    const { title, description, category, subject, price, condition, images } = req.body;

    if (!title || !description || !price) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const product = await Product.create({
      sellerId: req.user.id,
      title,
      description,
      category: category || 'other',
      subject,
      price,
      condition: condition || 'good',
      images: images || [],
    });

    res.status(201).json({
      message: 'Product created successfully',
      product,
    });
  } catch (error) {
    next(error);
  }
};

// Obtener todos los productos con filtros
const getProducts = async (req, res, next) => {
  try {
    const {
      category,
      subject,
      condition,
      minPrice,
      maxPrice,
      search,
      page = 1,
      limit = 12,
      sort = 'recent'
    } = req.query;

    const offset = (page - 1) * limit;

    const where = { available: true };

    if (category) {
      where.category = category;
    }

    if (subject) {
      where.subject = { [Op.iLike]: `%${subject}%` };
    }

    if (condition) {
      where.condition = condition;
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price[Op.gte] = minPrice;
      if (maxPrice) where.price[Op.lte] = maxPrice;
    }

    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
      ];
    }

    let order = [['createdAt', 'DESC']];
    if (sort === 'price-low') order = [['price', 'ASC']];
    if (sort === 'price-high') order = [['price', 'DESC']];
    if (sort === 'rating') order = [['rating', 'DESC']];

    const { count, rows } = await Product.findAndCountAll({
      where,
      include: [{
        model: User,
        as: 'seller',
        attributes: ['id', 'firstName', 'lastName', 'rating', 'verified'],
      }],
      limit: parseInt(limit),
      offset,
      order,
    });

    res.json({
      products: rows,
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

// Obtener un producto por ID
const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id, {
      include: [
        {
          model: User,
          as: 'seller',
          attributes: ['id', 'firstName', 'lastName', 'rating', 'verified', 'phone', 'university'],
        },
        {
          model: Review,
          as: 'reviews',
          include: [{ model: User, as: 'reviewer', attributes: ['firstName', 'lastName'] }],
        },
      ],
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    next(error);
  }
};

// Actualizar un producto
const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, category, subject, price, condition, images, available } = req.body;

    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.sellerId !== req.user.id) {
      return res.status(403).json({ message: 'You can only edit your own products' });
    }

    await product.update({
      title: title || product.title,
      description: description || product.description,
      category: category || product.category,
      subject: subject || product.subject,
      price: price || product.price,
      condition: condition || product.condition,
      images: images || product.images,
      available: available !== undefined ? available : product.available,
    });

    res.json({
      message: 'Product updated successfully',
      product,
    });
  } catch (error) {
    next(error);
  }
};

// Eliminar un producto
const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.sellerId !== req.user.id) {
      return res.status(403).json({ message: 'You can only delete your own products' });
    }

    await product.destroy();

    res.json({ message: 'Product deleted successfully' });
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

