const express = require('express');
const {
  getUsers,
  updateUserStatus,
  updateUser,           // Añadido
  deleteUser,           // Añadido
  getPublications,
  deletePublication,    // Añadido
  getReports,
  getReportById,
  updatePublicationStatus,
  updatePublicationFeatured,
} = require('../controllers/adminController');
const { auth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(auth, requireAdmin);

router.get('/users', getUsers);
router.patch('/users/:id/status', updateUserStatus);
router.put('/users/:id', updateUser);               // NUEVO
router.delete('/users/:id', deleteUser);            // NUEVO

router.get('/publications', getPublications);
router.patch('/publications/:id/status', updatePublicationStatus);
router.patch('/publications/:id/featured', updatePublicationFeatured);
router.delete('/publications/:id', deletePublication); // NUEVO

router.get('/reports', getReports);
router.get('/reports/:id', getReportById);

module.exports = router;