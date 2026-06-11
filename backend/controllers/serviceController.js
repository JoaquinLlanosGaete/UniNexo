const { Service, User, Review } = require('../models');
const { Op } = require('sequelize');

// Crear un servicio
const createService = async (req, res, next) => {
  try {
    const { title, description, subject, price, priceUnit, category } = req.body;

    if (!title || !description || !subject || !price) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const service = await Service.create({
      tutorId: req.user.id,
      title,
      description,
      subject,
      price,
      priceUnit: priceUnit || 'hour',
      category: category || 'tutoring',
    });

    res.status(201).json({
      message: 'Service created successfully',
      service,
    });
  } catch (error) {
    next(error);
  }
};

// Obtener todos los servicios con filtros
const getServices = async (req, res, next) => {
  try {
    const { subject, category, minPrice, maxPrice, search, page = 1, limit = 12 } = req.query;
    const offset = (page - 1) * limit;

    const where = { active: true };

    if (subject) {
      where.subject = { [Op.iLike]: `%${subject}%` };
    }

    if (category) {
      where.category = category;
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

    const { count, rows } = await Service.findAndCountAll({
      where,
      include: [{
        model: User,
        as: 'tutor',
        attributes: ['id', 'firstName', 'lastName', 'rating', 'verified', 'carrera'],
      }],
      limit: parseInt(limit),
      offset,
      order: [['createdAt', 'DESC']],
    });

    res.json({
      services: rows,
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

// Obtener un servicio por ID
const getServiceById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const service = await Service.findByPk(id, {
      include: [
        {
          model: User,
          as: 'tutor',
          attributes: ['id', 'firstName', 'lastName', 'rating', 'verified', 'bio', 'carrera', 'university'],
        },
        {
          model: Review,
          as: 'reviews',
          include: [{ model: User, as: 'reviewer', attributes: ['firstName', 'lastName'] }],
        },
      ],
    });

    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    res.json(service);
  } catch (error) {
    next(error);
  }
};

// Actualizar un servicio
const updateService = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, subject, price, priceUnit, category, active } = req.body;

    const service = await Service.findByPk(id);

    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    if (service.tutorId !== req.user.id) {
      return res.status(403).json({ message: 'You can only edit your own services' });
    }

    await service.update({
      title: title || service.title,
      description: description || service.description,
      subject: subject || service.subject,
      price: price || service.price,
      priceUnit: priceUnit || service.priceUnit,
      category: category || service.category,
      active: active !== undefined ? active : service.active,
    });

    res.json({
      message: 'Service updated successfully',
      service,
    });
  } catch (error) {
    next(error);
  }
};

// Eliminar un servicio
const deleteService = async (req, res, next) => {
  try {
    const { id } = req.params;

    const service = await Service.findByPk(id);

    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    if (service.tutorId !== req.user.id) {
      return res.status(403).json({ message: 'You can only delete your own services' });
    }

    await service.destroy();

    res.json({ message: 'Service deleted successfully' });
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

