const express = require('express');
const {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService,
} = require('../controllers/serviceController');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Rutas públicas
router.get('/', getServices);
router.get('/:id', getServiceById);

// Rutas protegidas
router.post('/', auth, authorize('tutor', 'admin'), createService);
router.put('/:id', auth, authorize('tutor', 'admin'), updateService);
router.delete('/:id', auth, authorize('tutor', 'admin'), deleteService);

module.exports = router;

