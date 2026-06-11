const Usuario = require('./User');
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

// ============================================================================
// RELACIONES USUARIO - INSTITUCION
// ============================================================================
Usuario.belongsTo(Institucion, { foreignKey: 'institucion_id', as: 'institucion' });
Institucion.hasMany(Usuario, { foreignKey: 'institucion_id', as: 'usuarios' });

// ============================================================================
// RELACIONES USUARIO - PUBLICACION
// ============================================================================
Usuario.hasMany(Publicacion, { foreignKey: 'usuario_id', as: 'publicaciones' });
Publicacion.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'autor' });

// ============================================================================
// RELACIONES PUBLICACION - SERVICIO/PRODUCTO
// ============================================================================
Publicacion.hasOne(ServicioFreelance, { foreignKey: 'publicacion_id', as: 'servicio' });
ServicioFreelance.belongsTo(Publicacion, { foreignKey: 'publicacion_id', as: 'publicacion' });

Publicacion.hasOne(ProductoMarketplace, { foreignKey: 'publicacion_id', as: 'producto' });
ProductoMarketplace.belongsTo(Publicacion, { foreignKey: 'publicacion_id', as: 'publicacion' });

// ============================================================================
// RELACIONES PUBLICACION - IMAGEN
// ============================================================================
Publicacion.hasMany(ImagenPublicacion, { foreignKey: 'publicacion_id', as: 'imagenes' });
ImagenPublicacion.belongsTo(Publicacion, { foreignKey: 'publicacion_id' });

// ============================================================================
// RELACIONES USUARIO - EMAIL VERIFICADO
// ============================================================================
Usuario.hasOne(EmailVerificado, { foreignKey: 'usuario_id', as: 'verificacion' });
EmailVerificado.belongsTo(Usuario, { foreignKey: 'usuario_id' });

// ============================================================================
// RELACIONES CONVERSACION
// ============================================================================
Publicacion.hasMany(Conversacion, { foreignKey: 'publicacion_id', as: 'conversaciones' });
Conversacion.belongsTo(Publicacion, { foreignKey: 'publicacion_id', as: 'publicacion' });

Usuario.hasMany(Conversacion, { foreignKey: 'comprador_id', as: 'compras' });
Conversacion.belongsTo(Usuario, { foreignKey: 'comprador_id', as: 'comprador' });

Usuario.hasMany(Conversacion, { foreignKey: 'vendedor_id', as: 'ventas' });
Conversacion.belongsTo(Usuario, { foreignKey: 'vendedor_id', as: 'vendedor' });

// ============================================================================
// RELACIONES MENSAJE
// ============================================================================
Conversacion.hasMany(Mensaje, { foreignKey: 'conversacion_id', as: 'mensajes' });
Mensaje.belongsTo(Conversacion, { foreignKey: 'conversacion_id' });

Usuario.hasMany(Mensaje, { foreignKey: 'emisor_id', as: 'mensajesEnviados' });
Mensaje.belongsTo(Usuario, { foreignKey: 'emisor_id', as: 'emisor' });

// ============================================================================
// RELACIONES CALIFICACION
// ============================================================================
Usuario.hasMany(Calificacion, { foreignKey: 'evaluador_id', as: 'calificacionesOtorgadas' });
Calificacion.belongsTo(Usuario, { foreignKey: 'evaluador_id', as: 'evaluador' });

Usuario.hasMany(Calificacion, { foreignKey: 'vendedor_id', as: 'calificacionesRecibidas' });
Calificacion.belongsTo(Usuario, { foreignKey: 'vendedor_id', as: 'vendedor' });

Publicacion.hasMany(Calificacion, { foreignKey: 'publicacion_id', as: 'calificaciones' });
Calificacion.belongsTo(Publicacion, { foreignKey: 'publicacion_id', as: 'publicacion' });

// ============================================================================
// RELACIONES PUBLICACION GUARDADA
// ============================================================================
Usuario.hasMany(PublicacionGuardada, { foreignKey: 'usuario_id', as: 'guardadas' });
PublicacionGuardada.belongsTo(Usuario, { foreignKey: 'usuario_id' });

Publicacion.hasMany(PublicacionGuardada, { foreignKey: 'publicacion_id', as: 'guardadaPor' });
PublicacionGuardada.belongsTo(Publicacion, { foreignKey: 'publicacion_id' });

// ============================================================================
// RELACIONES LOG AUDITORIA
// ============================================================================
Usuario.hasMany(LogAuditoria, { foreignKey: 'usuario_id', as: 'acciones' });
LogAuditoria.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario' });

// ============================================================================
// EXPORTAR TODOS LOS MODELOS
// ============================================================================
module.exports = {
  Usuario,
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
};

