const express = require('express');
const { getUserById, getUserPublications, getUserReviews, getUserActivity } = require('../controllers/usersController');
const router = express.Router();

router.get('/:id', getUserById);
router.get('/:id/publications', getUserPublications);
router.get('/:id/reviews', getUserReviews);
router.get('/:id/activity', getUserActivity);

module.exports = router;
