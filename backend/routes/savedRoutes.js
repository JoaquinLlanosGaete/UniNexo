const express = require('express');
const { savePublication, listSaved, removeSaved } = require('../controllers/savedController');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.use(auth);

router.post('/', savePublication);
router.get('/', listSaved);
router.delete('/:publicacionId', removeSaved);

module.exports = router;
