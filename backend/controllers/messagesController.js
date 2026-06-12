const {
  Publicacion,
  Conversacion,
  Mensaje,
  User,
  ImagenPublicacion,
  ServicioFreelance,
  ProductoMarketplace,
  ReporteConversacion,
} = require('../models');
const { Op } = require('sequelize');

const publicationInclude = [
  { model: ImagenPublicacion, as: 'imagenes' },
  { model: User, as: 'autor' },
  { model: ServicioFreelance, as: 'servicio' },
  { model: ProductoMarketplace, as: 'producto' },
];

const listConversations = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const conversations = await Conversacion.findAll({
      where: {
        estado: 'activa',
        [Op.or]: [
          { comprador_id: userId },
          { vendedor_id: userId },
        ],
      },
      include: [
        {
          model: Publicacion,
          as: 'publicacion',
          include: publicationInclude,
        },
        { model: User, as: 'comprador', attributes: ['id', 'nombre', 'carrera', 'pais', 'rating_avg'] },
        { model: User, as: 'vendedor', attributes: ['id', 'nombre', 'carrera', 'pais', 'rating_avg'] },
        {
          model: Mensaje,
          as: 'mensajes',
          include: [{ model: User, as: 'emisor', attributes: ['id', 'nombre'] }],
          order: [['fecha_envio', 'DESC']],
          limit: 1,
        },
      ],
      order: [['fecha_creacion', 'DESC']],
    });

    const formatted = conversations.map((conversation) => ({
      id: conversation.id,
      publicacion: conversation.publicacion,
      comprador: conversation.comprador,
      vendedor: conversation.vendedor,
      ultimo_mensaje: conversation.mensajes?.[0] || null,
      fecha_creacion: conversation.fecha_creacion,
      es_propietario: conversation.vendedor_id === userId,
    }));

    res.json({ conversations: formatted });
  } catch (error) {
    next(error);
  }
};

const openConversationFromPublication = async (req, res, next) => {
  try {
    const { publicacionId, contenidoInicial } = req.body;
    const comprador_id = req.user.id;

    if (!publicacionId) {
      return res.status(400).json({ message: 'publicacionId required' });
    }

    const pub = await Publicacion.findByPk(publicacionId);
    if (!pub) {
      return res.status(404).json({ message: 'Publication not found' });
    }

    if (pub.usuario_id === comprador_id) {
      return res.status(400).json({ message: 'No puedes contactar tu propia publicación' });
    }

    const vendedor_id = pub.usuario_id;

    let conversacion = await Conversacion.findOne({
      where: { publicacion_id: publicacionId, comprador_id, vendedor_id },
    });

    if (!conversacion) {
      conversacion = await Conversacion.create({
        publicacion_id: publicacionId,
        comprador_id,
        vendedor_id,
        estado: 'activa',
      });
    } else if (conversacion.estado !== 'activa') {
      return res.status(409).json({ message: 'Conversation closed' });
    }

    if (contenidoInicial && contenidoInicial.trim()) {
      await Mensaje.create({
        conversacion_id: conversacion.id,
        emisor_id: comprador_id,
        contenido: contenidoInicial.trim(),
      });
    }

    const fullConversation = await Conversacion.findByPk(conversacion.id, {
      include: [
        { model: Publicacion, as: 'publicacion', include: publicationInclude },
        { model: User, as: 'comprador', attributes: ['id', 'nombre', 'carrera', 'pais', 'rating_avg'] },
        { model: User, as: 'vendedor', attributes: ['id', 'nombre', 'carrera', 'pais', 'rating_avg'] },
      ],
    });

    const messages = await Mensaje.findAll({
      where: { conversacion_id: conversacion.id },
      include: [{ model: User, as: 'emisor', attributes: ['id', 'nombre'] }],
      order: [['fecha_envio', 'ASC']],
    });

    res.status(201).json({ conversation: fullConversation, messages });
  } catch (error) {
    next(error);
  }
};

const getConversationMessages = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const conversation = await Conversacion.findByPk(id, {
      include: [
        { model: Publicacion, as: 'publicacion', include: publicationInclude },
        { model: User, as: 'comprador', attributes: ['id', 'nombre', 'carrera', 'pais'] },
        { model: User, as: 'vendedor', attributes: ['id', 'nombre', 'carrera', 'pais'] },
      ],
    });

    if (!conversation) return res.status(404).json({ message: 'Conversation not found' });
    if (conversation.comprador_id !== userId && conversation.vendedor_id !== userId) {
      return res.status(403).json({ message: 'Not authorized for this conversation' });
    }
    if (conversation.estado === 'cerrada') {
      return res.status(409).json({ message: 'Conversation closed' });
    }

    const messages = await Mensaje.findAll({
      where: { conversacion_id: id },
      include: [{ model: User, as: 'emisor', attributes: ['id', 'nombre'] }],
      order: [['fecha_envio', 'ASC']],
    });

    res.json({ conversation, messages });
  } catch (error) {
    next(error);
  }
};

const sendReplyInConversation = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { contenido } = req.body;
    const userId = req.user.id;

    if (!contenido || !contenido.trim()) {
      return res.status(400).json({ message: 'contenido is required' });
    }

    const conversation = await Conversacion.findByPk(id);
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    if (conversation.comprador_id !== userId && conversation.vendedor_id !== userId) {
      return res.status(403).json({ message: 'Not authorized for this conversation' });
    }
    if (conversation.estado === 'cerrada') {
      return res.status(409).json({ message: 'Conversation closed' });
    }

    const mensaje = await Mensaje.create({
      conversacion_id: conversation.id,
      emisor_id: userId,
      contenido: contenido.trim(),
    });

    res.status(201).json({ message: 'Message sent', mensaje });
  } catch (error) {
    next(error);
  }
};

const leaveConversation = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const conversation = await Conversacion.findByPk(id);
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    if (conversation.comprador_id !== userId && conversation.vendedor_id !== userId) {
      return res.status(403).json({ message: 'Not authorized for this conversation' });
    }

    await conversation.update({
      estado: 'cerrada',
      cerrada_en: new Date(),
    });

    res.json({ message: 'Conversation closed successfully', closed: true });
  } catch (error) {
    next(error);
  }
};

const reportConversation = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { motivo } = req.body;
    const userId = req.user.id;

    if (!motivo || !motivo.trim()) {
      return res.status(400).json({ message: 'motivo is required' });
    }

    const conversation = await Conversacion.findByPk(id);
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    if (conversation.comprador_id !== userId && conversation.vendedor_id !== userId) {
      return res.status(403).json({ message: 'Not authorized for this conversation' });
    }

    const reporte = await ReporteConversacion.create({
      conversacion_id: conversation.id,
      reportante_id: userId,
      motivo: motivo.trim(),
    });

    await conversation.update({
      estado: 'cerrada',
      cerrada_en: new Date(),
    });

    res.status(201).json({ message: 'Conversation reported and closed', reporte, closed: true });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listConversations,
  openConversationFromPublication,
  getConversationMessages,
  sendReplyInConversation,
  leaveConversation,
  reportConversation,
};
