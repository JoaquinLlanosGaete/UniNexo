const { Calificacion, Publicacion, Conversacion, User } = require('../models');

const updateUserRating = async (vendedor_id) => {
  const ratings = await Calificacion.findAll({ where: { vendedor_id } });
  if (!ratings.length) return;

  const average = ratings.reduce((sum, item) => sum + item.estrellas, 0) / ratings.length;
  const vendedor = await User.findByPk(vendedor_id);
  if (!vendedor) return;

  vendedor.rating_avg = Number(average.toFixed(1));
  await vendedor.save();
};

const createReview = async (req, res, next) => {
  try {
    const evaluador_id = req.user.id;
    const { publicacionId, estrellas, comentario } = req.body;

    if (!publicacionId || estrellas == null) {
      return res.status(400).json({ message: 'publicacionId and estrellas are required' });
    }

    const rating = Number(estrellas);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'estrellas must be between 1 and 5' });
    }

    if (comentario && comentario.length > 500) {
      return res.status(400).json({ message: 'comentario must be 500 characters or less' });
    }

    const publicacion = await Publicacion.findByPk(publicacionId);
    if (!publicacion) {
      return res.status(404).json({ message: 'Publication not found' });
    }

    if (publicacion.usuario_id === evaluador_id) {
      return res.status(400).json({ message: 'No puedes valorar tu propia publicación' });
    }

    const existingConversation = await Conversacion.findOne({
      where: {
        publicacion_id: publicacionId,
        comprador_id: evaluador_id,
        vendedor_id: publicacion.usuario_id,
      },
    });

    if (!existingConversation) {
      return res.status(403).json({ message: 'Debes tener una conversación previa con el vendedor para reseñar esta publicación' });
    }

    const existingReview = await Calificacion.findOne({
      where: {
        evaluador_id,
        vendedor_id: publicacion.usuario_id,
        publicacion_id: publicacionId,
      },
    });

    if (existingReview) {
      return res.status(400).json({ message: 'Ya existe una reseña para esta publicación' });
    }

    const review = await Calificacion.create({
      evaluador_id,
      vendedor_id: publicacion.usuario_id,
      publicacion_id: publicacionId,
      estrellas: rating,
      comentario: comentario?.trim() || null,
    });

    await updateUserRating(publicacion.usuario_id);

    res.status(201).json({ message: 'Review created', review });
  } catch (error) {
    next(error);
  }
};

const listReviews = async (req, res, next) => {
  try {
    const { publicacionId, vendedorId } = req.query;

    const where = {};
    if (publicacionId) where.publicacion_id = publicacionId;
    if (vendedorId) where.vendedor_id = vendedorId;

    const reviews = await Calificacion.findAll({
      where,
      include: [{ model: User, as: 'evaluador', attributes: ['id', 'nombre', 'carrera', 'foto_perfil'] }],
      order: [['fecha_evaluacion', 'DESC']],
    });

    res.json({ reviews });
  } catch (error) {
    next(error);
  }
};

const updateReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const evaluador_id = req.user.id;
    const { estrellas, comentario } = req.body;

    const review = await Calificacion.findByPk(id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    if (review.evaluador_id !== evaluador_id) {
      return res.status(403).json({ message: 'Not authorized to edit this review' });
    }

    if (estrellas == null) {
      return res.status(400).json({ message: 'estrellas are required' });
    }

    const rating = Number(estrellas);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'estrellas must be between 1 and 5' });
    }

    if (comentario && comentario.length > 500) {
      return res.status(400).json({ message: 'comentario must be 500 characters or less' });
    }

    await review.update({
      estrellas: rating,
      comentario: comentario?.trim() || null,
    });

    await updateUserRating(review.vendedor_id);

    const updatedReview = await Calificacion.findByPk(review.id, {
      include: [{ model: User, as: 'evaluador', attributes: ['id', 'nombre', 'carrera', 'foto_perfil'] }],
    });

    res.json({ message: 'Review updated', review: updatedReview });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  listReviews,
  updateReview,
};
