const express = require('express');
const {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService,
} = require('../controllers/serviceController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Rutas públicas
router.get('/', getServices);
router.get('/:id', getServiceById);

// Rutas protegidas
router.post('/', auth, createService);
router.put('/:id', auth, updateService);
router.delete('/:id', auth, deleteService);

module.exports = router;

