const sequelize = require('./config/database');
const {
  User,
  Institucion,
  Publicacion,
  ServicioFreelance,
  ProductoMarketplace,
  ImagenPublicacion,
  Conversacion,
  Mensaje,
  Calificacion,
  PublicacionGuardada,
} = require('./models');

const seedDatabase = async () => {
  try {
    await sequelize.sync({ force: true });
    console.log('✓ Database synchronized');

    const institucion = await Institucion.create({
      nombre: 'PUCV',
      dominio_autorizado: 'pucv.cl',
    });

    const users = await User.bulkCreate([
      {
        email: 'admin@pucv.cl',
        password: 'password123',
        nombre: 'Admin UniNexo',
        carrera: 'Administración',
        pais: 'Chile',
        institucion_id: institucion.id,
        rol: 'admin',
        estado_usuario: 'activo',
        bio: 'Cuenta administrativa de prueba.',
      },
      {
        email: 'estudiante1@pucv.cl',
        password: 'password123',
        nombre: 'Carlos Mendoza',
        carrera: 'Ingeniería Civil',
        pais: 'Chile',
        institucion_id: institucion.id,
        fecha_nacimiento: new Date('2002-05-15'),
        bio: 'Estudiante demo de ingeniería.',
        foto_perfil: null,
      },
      {
        email: 'tutor1@pucv.cl',
        password: 'password123',
        nombre: 'María González',
        carrera: 'Ingeniería Civil Informática',
        pais: 'Chile',
        institucion_id: institucion.id,
        fecha_nacimiento: new Date('2000-08-10'),
        rating_avg: 4.9,
        bio: 'Tutora demo de programación y cálculo.',
      },
      {
        email: 'tutor2@usm.cl',
        password: 'password123',
        nombre: 'Juan Rojas',
        carrera: 'Ingeniería Civil',
        pais: 'Chile',
        institucion_id: institucion.id,
        fecha_nacimiento: new Date('1999-11-20'),
        rating_avg: 4.8,
        bio: 'Tutor demo de física.',
      },
      {
        email: 'vendedor1@uv.cl',
        password: 'password123',
        nombre: 'Ana Pérez',
        carrera: 'Administración',
        pais: 'Chile',
        institucion_id: institucion.id,
        fecha_nacimiento: new Date('2001-03-12'),
        bio: 'Vendedora demo de artículos académicos.',
      },
    ], { individualHooks: true });

    console.log(`✓ Created ${users.length} users`);

    const servicePublicaciones = await Promise.all([
      Publicacion.create({ usuario_id: users[2].id, tipo: 'freelance', es_destacada: true, destacada_hasta: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) }),
      Publicacion.create({ usuario_id: users[2].id, tipo: 'freelance' }),
      Publicacion.create({ usuario_id: users[3].id, tipo: 'freelance' }),
    ]);

    const servicios = await ServicioFreelance.bulkCreate([
      {
        publicacion_id: servicePublicaciones[0].id,
        titulo: 'Tutoría de Cálculo I y II',
        materia: 'Cálculo',
        precio_hora: 15000,
        disponibilidad_horaria: 'Lunes, miércoles y viernes 18:00-20:00',
        url_portada: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1000&auto=format&fit=crop',
        descripcion: 'Clases y ejercicios guiados para entender y aprobar tus ramos de cálculo.',
      },
      {
        publicacion_id: servicePublicaciones[1].id,
        titulo: 'Desarrollo en Python',
        materia: 'Programación',
        precio_hora: 18000,
        disponibilidad_horaria: 'Martes y jueves 17:00-20:00',
        url_portada: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=1000&auto=format&fit=crop',
        descripcion: 'Programas, scripts y ayuda en tareas en Python.',
      },
      {
        publicacion_id: servicePublicaciones[2].id,
        titulo: 'Física Mecánica',
        materia: 'Física',
        precio_hora: 16000,
        disponibilidad_horaria: 'Sábados 10:00-13:00',
        url_portada: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?q=80&w=1000&auto=format&fit=crop',
        descripcion: 'Ayuda en física mecánica, movimiento y energía.',
      },
    ]);

    console.log(`✓ Created ${servicios.length} services`);

    const productPublicaciones = await Promise.all([
      Publicacion.create({ usuario_id: users[4].id, tipo: 'marketplace' }),
      Publicacion.create({ usuario_id: users[4].id, tipo: 'marketplace' }),
      Publicacion.create({ usuario_id: users[1].id, tipo: 'marketplace' }),
    ]);

    const products = await ProductoMarketplace.bulkCreate([
      {
        publicacion_id: productPublicaciones[0].id,
        titulo: 'Calculadora Casio fx-82',
        precio: 15000,
        estado_articulo: 'poco uso',
        categoria: 'Calculadoras',
        materia: 'Matemáticas',
        descripcion: 'Calculadora científica en excelente estado, poco uso.',
      },
      {
        publicacion_id: productPublicaciones[1].id,
        titulo: 'Libro Cálculo I',
        precio: 22000,
        estado_articulo: 'usado',
        categoria: 'Libros',
        materia: 'Cálculo',
        descripcion: 'Libro de texto usado pero en buen estado para Cálculo I.',
      },
      {
        publicacion_id: productPublicaciones[2].id,
        titulo: 'Apuntes Física Mecánica',
        precio: 6000,
        estado_articulo: 'poco uso',
        categoria: 'Apuntes',
        materia: 'Física',
        descripcion: 'Apuntes completos y organizados de Física Mecánica.',
      },
    ]);

    console.log(`✓ Created ${products.length} products`);

    const imagenes = [
      { publicacion_id: productPublicaciones[0].id, url_imagen: 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?q=80&w=1000&auto=format&fit=crop', es_principal: true },
      { publicacion_id: productPublicaciones[1].id, url_imagen: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=1000&auto=format&fit=crop', es_principal: true },
      { publicacion_id: productPublicaciones[2].id, url_imagen: 'https://images.unsplash.com/photo-1517842645767-c639042777db?q=80&w=1000&auto=format&fit=crop', es_principal: true },
    ];
    await ImagenPublicacion.bulkCreate(imagenes);

    const conversacion = await Conversacion.create({
      publicacion_id: productPublicaciones[0].id,
      comprador_id: users[0].id,
      vendedor_id: users[3].id,
    });

    const serviceConversation = await Conversacion.create({
      publicacion_id: servicePublicaciones[0].id,
      comprador_id: users[0].id,
      vendedor_id: users[1].id,
    });

    await Mensaje.bulkCreate([
      { conversacion_id: conversacion.id, emisor_id: users[1].id, contenido: 'Hola, ¿sigue disponible la calculadora?' },
      { conversacion_id: conversacion.id, emisor_id: users[4].id, contenido: 'Sí, sigue disponible.' },
      { conversacion_id: serviceConversation.id, emisor_id: users[1].id, contenido: 'Hola, ¿me puedes ayudar con cálculo?' },
      { conversacion_id: serviceConversation.id, emisor_id: users[2].id, contenido: 'Sí, claro.' },
    ]);

    await Calificacion.create({
      evaluador_id: users[1].id,
      vendedor_id: users[2].id,
      publicacion_id: servicePublicaciones[0].id,
      estrellas: 5,
      comentario: 'Explica muy claro y resuelve dudas rápido.',
    });

    await Calificacion.create({
      evaluador_id: users[1].id,
      vendedor_id: users[4].id,
      publicacion_id: productPublicaciones[0].id,
      estrellas: 4,
      comentario: 'Entrega rápida y producto en buen estado.',
    });

    await PublicacionGuardada.create({
      usuario_id: users[1].id,
      publicacion_id: servicePublicaciones[0].id,
    });

    console.log('✓ Database seeded successfully!');
    console.log('\nCredenciales de prueba:');
    console.log('Admin: admin@pucv.cl / password123');
    console.log('Estudiante: estudiante1@pucv.cl / password123');
    console.log('Tutor 1: tutor1@pucv.cl / password123');
    console.log('Tutor 2: tutor2@usm.cl / password123');
    console.log('Vendedor: vendedor1@uv.cl / password123');

    process.exit(0);
  } catch (error) {
    console.error('✗ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
