const sequelize = require('./config/database');
const { User, Service, Product } = require('./models');

const seedDatabase = async () => {
  try {
    await sequelize.sync({ alter: true });
    console.log('✓ Database synchronized');

    // Limpiar datos previos
    await User.destroy({ where: {} });
    console.log('✓ Old data cleared');

    // Crear usuarios de prueba
    const users = await User.bulkCreate([
      {
        email: 'estudiante@example.com',
        password: 'password123',
        firstName: 'Carlos',
        lastName: 'Mendoza',
        role: 'student',
        university: 'PUCV',
        carrera: 'Ingeniería Civil',
        verified: true,
      },
      {
        email: 'tutor1@example.com',
        password: 'password123',
        firstName: 'María',
        lastName: 'González',
        role: 'tutor',
        university: 'PUCV',
        carrera: 'Ingeniería Civil Informática',
        bio: 'Especialista en Cálculo y Programación con 5 años de experiencia',
        rating: 4.9,
        totalReviews: 45,
        verified: true,
      },
      {
        email: 'tutor2@example.com',
        password: 'password123',
        firstName: 'Juan',
        lastName: 'Rojas',
        role: 'tutor',
        university: 'PUCV',
        carrera: 'Ingeniería Civil',
        bio: 'Profesor de Física y Termodinámica',
        rating: 4.8,
        totalReviews: 32,
        verified: true,
      },
      {
        email: 'vendedor@example.com',
        password: 'password123',
        firstName: 'Ana',
        lastName: 'Pérez',
        role: 'seller',
        university: 'PUCV',
        carrera: 'Administración',
        verified: true,
      },
    ]);

    console.log(`✓ Created ${users.length} users`);

    // Crear servicios de tutoría
    const services = await Service.bulkCreate([
      {
        tutorId: users[1].id,
        title: 'Tutoría de Cálculo I y II',
        description: 'Clases y ejercicios guiados para entender y aprobar tus ramos de cálculo',
        subject: 'Calculo',
        price: 15000,
        priceUnit: 'hour',
        category: 'tutoring',
        rating: 4.9,
        totalReviews: 25,
        active: true,
      },
      {
        tutorId: users[1].id,
        title: 'Desarrollo en Python',
        description: 'Programas, scripts y ayuda en tareas en python',
        subject: 'Programación',
        price: 18000,
        priceUnit: 'hour',
        category: 'tutoring',
        rating: 4.8,
        totalReviews: 20,
        active: true,
      },
      {
        tutorId: users[2].id,
        title: 'Física Mecánica',
        description: 'Ayuda en Física Mecánica, movimiento, fuerzas y energía',
        subject: 'Fisica',
        price: 16000,
        priceUnit: 'hour',
        category: 'tutoring',
        rating: 4.7,
        totalReviews: 18,
        active: true,
      },
    ]);

    console.log(`✓ Created ${services.length} services`);

    // Crear productos
    const products = await Product.bulkCreate([
      {
        sellerId: users[3].id,
        title: 'Calculadora Casio fx-82',
        description: 'Calculadora científica en excelente estado, poco uso',
        category: 'calculators',
        subject: 'Matematicas',
        price: 15000,
        condition: 'like-new',
        rating: 4.5,
        totalReviews: 8,
        available: true,
      },
      {
        sellerId: users[3].id,
        title: 'Libro Cálculo I',
        description: 'Libro de texto usado pero en buen estado para Cálculo I',
        category: 'books',
        subject: 'Calculo',
        price: 22000,
        condition: 'good',
        rating: 4.6,
        totalReviews: 12,
        available: true,
      },
      {
        sellerId: users[0].id,
        title: 'Apuntes Física Mecánica',
        description: 'Apuntes completos y organizados de Física Mecánica',
        category: 'notes',
        subject: 'Fisica',
        price: 6000,
        condition: 'good',
        rating: 4.3,
        totalReviews: 5,
        available: true,
      },
    ]);

    console.log(`✓ Created ${products.length} products`);

    console.log('✓ Database seeded successfully!');
    console.log('\nCredenciales de prueba:');
    console.log('Estudiante: estudiante@example.com / password123');
    console.log('Tutor 1: tutor1@example.com / password123');
    console.log('Tutor 2: tutor2@example.com / password123');
    console.log('Vendedor: vendedor@example.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('✗ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();

