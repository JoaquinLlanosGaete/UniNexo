const express = require('express');
const { register, login, getProfile, updateProfile, verifyEmail } = require('../controllers/authController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Rutas públicas
router.post('/register', register);
router.post('/login', login);
router.post('/verify-email', verifyEmail);

// Rutas protegidas
router.get('/profile', auth, getProfile);
router.patch('/profile', auth, updateProfile);

module.exports = router;
