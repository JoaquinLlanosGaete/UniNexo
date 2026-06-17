const express = require('express');
const {
    getUserById,
    getUserPublications,
    getUserReviews,
    getUserActivity,
    getTopTutors
} = require('../controllers/usersController');

const router = express.Router();

// IMPORTANTE: /top debe ir antes de /:id
router.get('/top', getTopTutors);
router.get('/:id', getUserById);
router.get('/:id/publications', getUserPublications);
router.get('/:id/activity', getUserActivity);
router.get('/:id/reviews', getUserReviews);

module.exports = router;