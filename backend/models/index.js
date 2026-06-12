const User = require('./User');
const Institucion = require('./Institucion');
const Publicacion = require('./Publicacion');
const ServicioFreelance = require('./ServicioFreelance');
const ProductoMarketplace = require('./ProductoMarketplace');
const EmailVerificado = require('./EmailVerificado');
const Conversacion = require('./Conversacion');
const Mensaje = require('./Mensaje');
const Calificacion = require('./Calificacion');
const PublicacionGuardada = require('./PublicacionGuardada');
const ImagenPublicacion = require('./ImagenPublicacion');
const LogAuditoria = require('./LogAuditoria');
const ReporteConversacion = require('./ReporteConversacion');
const Service = require('./Service');
const Product = require('./Product');
const Review = require('./Review');
const Order = require('./Order');

// ============================================================================
// RELACIONES USUARIO - INSTITUCION
// ============================================================================
User.belongsTo(Institucion, { foreignKey: 'institucion_id', as: 'institucion' });
Institucion.hasMany(User, { foreignKey: 'institucion_id', as: 'usuarios' });

// ============================================================================
// RELACIONES USUARIO - PUBLICACION
// ============================================================================
User.hasMany(Publicacion, { foreignKey: 'usuario_id', as: 'publicaciones' });
Publicacion.belongsTo(User, { foreignKey: 'usuario_id', as: 'autor' });

// ============================================================================
// RELACIONES PUBLICACION - SERVICIO/PRODUCTO
// ============================================================================
Publicacion.hasOne(ServicioFreelance, { foreignKey: 'publicacion_id', as: 'servicio' });
ServicioFreelance.belongsTo(Publicacion, { foreignKey: 'publicacion_id', as: 'publicacion' });

Publicacion.hasOne(ProductoMarketplace, { foreignKey: 'publicacion_id', as: 'producto' });
ProductoMarketplace.belongsTo(Publicacion, { foreignKey: 'publicacion_id', as: 'publicacion' });

// ============================================================================
// MODELOS LEGACY
// ============================================================================
// Product, Service, Review y Order se conservan como legado para no romper
// dependencias existentes, pero no forman parte del esquema canónico de UniNexo.

// ============================================================================
// RELACIONES PUBLICACION - IMAGEN
// ============================================================================
Publicacion.hasMany(ImagenPublicacion, { foreignKey: 'publicacion_id', as: 'imagenes' });
ImagenPublicacion.belongsTo(Publicacion, { foreignKey: 'publicacion_id' });

// ============================================================================
// RELACIONES USUARIO - EMAIL VERIFICADO
// ============================================================================
User.hasOne(EmailVerificado, { foreignKey: 'usuario_id', as: 'verificacion' });
EmailVerificado.belongsTo(User, { foreignKey: 'usuario_id' });

// ============================================================================
// RELACIONES CONVERSACION
// ============================================================================
Publicacion.hasMany(Conversacion, { foreignKey: 'publicacion_id', as: 'conversaciones' });
Conversacion.belongsTo(Publicacion, { foreignKey: 'publicacion_id', as: 'publicacion' });

User.hasMany(Conversacion, { foreignKey: 'comprador_id', as: 'compras' });
Conversacion.belongsTo(User, { foreignKey: 'comprador_id', as: 'comprador' });

User.hasMany(Conversacion, { foreignKey: 'vendedor_id', as: 'ventas' });
Conversacion.belongsTo(User, { foreignKey: 'vendedor_id', as: 'vendedor' });

// ============================================================================
// RELACIONES MENSAJE
// ============================================================================
Conversacion.hasMany(Mensaje, { foreignKey: 'conversacion_id', as: 'mensajes' });
Mensaje.belongsTo(Conversacion, { foreignKey: 'conversacion_id' });

User.hasMany(Mensaje, { foreignKey: 'emisor_id', as: 'mensajesEnviados' });
Mensaje.belongsTo(User, { foreignKey: 'emisor_id', as: 'emisor' });

// ============================================================================
// RELACIONES CALIFICACION
// ============================================================================
User.hasMany(Calificacion, { foreignKey: 'evaluador_id', as: 'calificacionesOtorgadas' });
Calificacion.belongsTo(User, { foreignKey: 'evaluador_id', as: 'evaluador' });

User.hasMany(Calificacion, { foreignKey: 'vendedor_id', as: 'calificacionesRecibidas' });
Calificacion.belongsTo(User, { foreignKey: 'vendedor_id', as: 'vendedor' });

Publicacion.hasMany(Calificacion, { foreignKey: 'publicacion_id', as: 'calificaciones' });
Calificacion.belongsTo(Publicacion, { foreignKey: 'publicacion_id', as: 'publicacion' });

// ============================================================================
// RELACIONES PUBLICACION GUARDADA
// ============================================================================
User.hasMany(PublicacionGuardada, { foreignKey: 'usuario_id', as: 'guardadas' });
PublicacionGuardada.belongsTo(User, { foreignKey: 'usuario_id' });

Publicacion.hasMany(PublicacionGuardada, { foreignKey: 'publicacion_id', as: 'guardadaPor' });
PublicacionGuardada.belongsTo(Publicacion, { foreignKey: 'publicacion_id', as: 'publicacion' });

// ============================================================================
// RELACIONES LOG AUDITORIA
// ============================================================================
User.hasMany(LogAuditoria, { foreignKey: 'usuario_id', as: 'acciones' });
LogAuditoria.belongsTo(User, { foreignKey: 'usuario_id', as: 'usuario' });

// ============================================================================
// RELACIONES REPORTE CONVERSACION
// ============================================================================
User.hasMany(ReporteConversacion, { foreignKey: 'reportante_id', as: 'reportes' });
ReporteConversacion.belongsTo(User, { foreignKey: 'reportante_id', as: 'reportante' });

Conversacion.hasMany(ReporteConversacion, { foreignKey: 'conversacion_id', as: 'reportes' });
ReporteConversacion.belongsTo(Conversacion, { foreignKey: 'conversacion_id', as: 'conversacion' });

// ============================================================================
// EXPORTAR TODOS LOS MODELOS
// ============================================================================
module.exports = {
  User,
  Institucion,
  Publicacion,
  ServicioFreelance,
  ProductoMarketplace,
  EmailVerificado,
  Conversacion,
  Mensaje,
  Calificacion,
  PublicacionGuardada,
  ImagenPublicacion,
  LogAuditoria,
  ReporteConversacion,
  Service,
  Product,
  Review,
  Order,
};
