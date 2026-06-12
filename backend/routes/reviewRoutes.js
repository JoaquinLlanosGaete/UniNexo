const express = require('express');
const { createReview, listReviews, updateReview } = require('../controllers/reviewsController');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.get('/', listReviews);
router.post('/', auth, createReview);
router.put('/:id', auth, updateReview);

module.exports = router;
