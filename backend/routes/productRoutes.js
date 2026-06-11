const express = require('express');
const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Rutas públicas
router.get('/', getProducts);
router.get('/:id', getProductById);

// Rutas protegidas
router.post('/', auth, authorize('seller', 'student', 'tutor', 'admin'), createProduct);
router.put('/:id', auth, authorize('seller', 'student', 'tutor', 'admin'), updateProduct);
router.delete('/:id', auth, authorize('seller', 'student', 'tutor', 'admin'), deleteProduct);

module.exports = router;

