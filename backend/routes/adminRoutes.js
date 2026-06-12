const express = require('express');
const {
  getUsers,
  updateUserStatus,
  getPublications,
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
router.get('/publications', getPublications);
router.get('/reports', getReports);
router.get('/reports/:id', getReportById);
router.patch('/publications/:id/status', updatePublicationStatus);
router.patch('/publications/:id/featured', updatePublicationFeatured);

module.exports = router;
